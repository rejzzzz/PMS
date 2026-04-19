import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

// Cache admin lookup results for a short TTL to avoid hitting DB on every JWT refresh
const adminCache = new Map<string, { isAdmin: boolean; cachedAt: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

async function isEmailAdmin(email: string): Promise<boolean> {
    const cached = adminCache.get(email);
    if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
        return cached.isAdmin;
    }

    try {
        const dbConnect = (await import("@/lib/dbConnect")).default;
        const Admin = (await import("@/models/Admin")).default;

        await dbConnect();
        const admin = await Admin.findOne({ email });
        const isAdmin = !!admin;

        adminCache.set(email, { isAdmin, cachedAt: Date.now() });
        return isAdmin;
    } catch (error) {
        console.error("Error checking admin status:", error);
        // Return cached value on error if available (even if stale)
        if (cached) return cached.isAdmin;
        throw error;
    }
}

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            allowDangerousEmailAccountLinking: true,
        }),
    ],
    callbacks: {
        async signIn({ user, profile }: { user: { email?: string | null }; profile?: { email?: string } }) {
            const email = (user.email ?? profile?.email ?? "").toLowerCase();
            if (!email) return false;

            try {
                return await isEmailAdmin(email);
            } catch (error) {
                console.error("Error during sign in:", error);
                return false;
            }
        },

        async jwt({ token, account, user, profile }: any) {
            // On initial sign-in, capture user info
            if (account && user) {
                const email = (user.email ?? profile?.email ?? "").toLowerCase();
                token.email = email;
                token.name = user.name ?? profile?.name;
                token.picture = user.image ?? profile?.picture;
            }

            // Check admin status — uses in-memory cache to avoid DB hit every refresh
            if (token.email) {
                try {
                    const adminStatus = await isEmailAdmin(token.email as string);
                    token.role = adminStatus ? "admin" : "unauthorized";
                } catch (error) {
                    console.error("Error setting user role:", error);
                    // Preserve previously determined role on DB failure
                    if (!token.role) {
                        token.role = "unauthorized";
                    }
                }
            }

            return token;
        },

        async session({ session, token }: any) {
            if (session.user) {
                session.user.role = token.role ?? "unauthorized";
                session.user.id = token.sub;
            }
            return session;
        },

        async redirect({ url, baseUrl }: { url: string; baseUrl: string }) {
            if (url.startsWith("/")) return `${baseUrl}${url}`;
            if (new URL(url).origin === baseUrl) return url;
            return `${baseUrl}/admin`;
        },
    },

    pages: {
        signIn: "/login",
        error: "/login",
    },

    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },

    jwt: {
        secret: process.env.NEXTAUTH_SECRET,
    },

    secret: process.env.NEXTAUTH_SECRET,
};
