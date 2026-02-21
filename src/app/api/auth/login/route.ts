// src/app/api/auth/login/route.js
import dbConnect from "@/lib/dbConnect";
import Admin from "@/models/Admin";
import { IAdmin } from "@/models/Admin";
import Student from "@/models/Student";
import { IStudent } from "@/models/Student";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export async function POST(request) {
    await dbConnect();

    try {
        const { username, password } = await request.json();

        if (!username || !password) {
            return NextResponse.json(
                { message: "Username and password are required" },
                { status: 400 }
            );
        }

        // Try to find as Admin first
        let user: (IAdmin | IStudent) | null = await Admin.findOne({ username: username.toLowerCase() });
        let role = "admin";

        // If not admin, try to find as Student (by email or roll number)
        if (!user) {
            user = await Student.findOne({
                $or: [
                    { email: username.toLowerCase() },
                    { rollNumber: username.toUpperCase() }
                ]
            }).select('+password');
            role = "student";
        }

        if (!user) {
            return NextResponse.json(
                { message: "Invalid credentials" },
                { status: 401 }
            );
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return NextResponse.json(
                { message: "Invalid credentials" },
                { status: 401 }
            );
        }

        const payload = {
            id: user._id,
            username: (user as IAdmin).username ?? (user as IStudent).rollNumber,
            role: role,
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: "1d", // Token expires in 1 day
        });

        // In a real app, consider setting the token in an HttpOnly cookie for security
        return NextResponse.json({ success: true, token, role }); // Send role back to client
    } catch (error) {
        console.error("Login Error:", error);
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        );
    }
}
