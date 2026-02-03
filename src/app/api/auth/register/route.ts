import bcrypt from 'bcryptjs';

import connectDb from '@/lib/connectDB';

import User from '@/model/user.model';

import { NextResponse, type NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    connectDb();
    const { name, email, password } = await req.json();

    const exitingUser = await User.findOne({ email });

    if (exitingUser) {
      return NextResponse.json(
        { message: 'User is already exist' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { message: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashPassword,
    });

    return NextResponse.json(
      {
        user,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        message: `register error: ${err}`,
      },
      { status: 500 }
    );
  }
}
