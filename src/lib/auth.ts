// src/lib/auth.ts
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import dbConnect from "@/lib/dbConnect";
import Admin from "@/models/Admin";
import Student from "@/models/Student";

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                username: { label: "Username / Email / Roll Number", type: "text" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.username || !credentials?.password) {
                    return null;
                }

                await dbConnect();

                // 1. Try Admin by username or email
                const admin = await Admin.findOne({
                    $or: [
                        { username: credentials.username.toLowerCase() },
                        { email: credentials.username.toLowerCase() },
                    ]
                }).select("+password");

                if (admin) {
                    const isMatch = await admin.comparePassword(credentials.password);
                    if (isMatch) {
                        return {
                            id: admin._id.toString(),
                            email: admin.email,
                            name: admin.username,
                            role: "admin",
                        };
                    }
                    // Username found but wrong password — don't fall through to student check
                    return null;
                }

                // 2. Try Student by email or roll number
                const student = await Student.findOne({
                    $or: [
                        { email: credentials.username.toLowerCase() },
                        { rollNumber: credentials.username.toUpperCase() },
                    ],
                }).select("+password");

                if (student) {
                    const isMatch = await student.comparePassword(credentials.password);
                    if (isMatch) {
                        return {
                            id: student._id.toString(),
                            email: student.email,
                            name: student.name,
                            role: "student",
                        };
                    }
                }

                // No user found or wrong password
                return null;
            },
        }),
    ],

    callbacks: {
        async jwt({ token, user }) {
            // On initial sign-in, `user` is populated by authorize()
            if (user) {
                token.id = user.id;
                token.email = user.email;
                token.name = user.name;
                token.role = (user as { role?: string }).role ?? "unauthorized";
            }
            return token;
        },

        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.email = token.email as string;
                session.user.name = token.name as string;
                session.user.role = token.role as string;
            }
            return session;
        },

        async redirect({ url, baseUrl }) {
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

    secret: process.env.NEXTAUTH_SECRET,
};
