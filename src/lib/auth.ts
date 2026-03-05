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
            if (account && user) {
                const email = (
                    user.email ||
                    profile?.email ||
                    ""
                ).toLowerCase();

                try {
                    const dbConnect = (await import("@/lib/dbConnect")).default;
                    const Admin = (await import("@/models/Admin")).default;

                    await dbConnect();
                    const isAdmin = await Admin.findOne({ email });

                    // Determine user role
                    if (isAdmin) {
                        token.role = "admin";
                    } else if (email.endsWith("@iiits.in")) {
                        token.role = "student";
                    } else {
                        token.role = "unauthorized";
                    }
                } catch (error) {
                    console.error("Error setting user role:", error);
                    token.role = email.endsWith("@iiits.in") ? "student" : "unauthorized";
                }

                token.email = email;
                token.name = user.name || profile?.name;
                token.picture = user.image || profile?.picture;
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
