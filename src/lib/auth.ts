import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            allowDangerousEmailAccountLinking: true,
        }),
    ],
    callbacks: {
        async signIn({ user, account, profile }: any) {
            // Validate email domain
            const email = (user.email || profile?.email || "").toLowerCase();

            try {
                const dbConnect = (await import("@/lib/dbConnect")).default;
                const Admin = (await import("@/models/Admin")).default;

                await dbConnect();
                const isAdmin = await Admin.findOne({ email });

                // Allow if user is an admin or has @iiits.in email
                if (isAdmin || email.endsWith("@iiits.in")) {
                    return true;
                } else {
                    return false;
                }
            } catch (error) {
                console.error("Error during sign in:", error);
                return false;
            }
        },

        async jwt({ token, account, profile, user }: any) {
            // On initial sign-in, capture user info
            if (account && user) {
                const email = (
                    user.email ||
                    profile?.email ||
                    ""
                ).toLowerCase();

                token.email = email;
                token.name = user.name || profile?.name;
                token.picture = user.image || profile?.picture;
            }

            // Always check admin status on every token refresh
            // This ensures admins with @iiits.in emails get the correct role,
            // and also picks up newly added/removed admins
            if (token.email) {
                try {
                    const dbConnect = (await import("@/lib/dbConnect")).default;
                    const Admin = (await import("@/models/Admin")).default;

                    await dbConnect();
                    const isAdmin = await Admin.findOne({ email: token.email });

                    if (isAdmin) {
                        token.role = "admin";
                    } else if (token.email.endsWith("@iiits.in")) {
                        token.role = "student";
                    } else {
                        token.role = "unauthorized";
                    }
                } catch (error) {
                    console.error("Error setting user role:", error);
                    // On DB error, preserve previously determined role if available;
                    // only fall back to domain check if no role was ever set
                    if (!token.role) {
                        token.role = token.email.endsWith("@iiits.in") ? "student" : "unauthorized";
                    }
                }
            }

            return token;
        },

        async session({ session, token }: any) {
            if (session.user) {
                session.user.role = token.role || "student";

                // For students, look up their MongoDB _id by email
                if (token.role === "student" && token.email) {
                    try {
                        const dbConnect = (await import("@/lib/dbConnect"))
                            .default;
                        const Student = (await import("@/models/Student"))
                            .default;

                        await dbConnect();
                        const student = await Student.findOne({
                            email: token.email,
                        }).select("_id");

                        if (student) {
                            session.user.id = student._id.toString();
                        } else {
                            // Student not found in database
                            session.user.id = token.sub; // Fallback to OAuth ID
                        }
                    } catch (error) {
                        console.error("Error fetching student ID:", error);
                        session.user.id = token.sub; // Fallback to OAuth ID
                    }
                } else {
                    session.user.id = token.sub; // For admin or other roles
                }
            }
            return session;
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
