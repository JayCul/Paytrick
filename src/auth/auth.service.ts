import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { InjectModel } from '@nestjs/mongoose';
import { error } from 'console';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel('User') private readonly userModel: Model<any>,
    private readonly jwtService: JwtService,
  ) {}

  async register(email: string, password: string, walletAddress: string) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new this.userModel({
      email,
      passwordHash: hashedPassword,
      walletAddress,
    });
    await user.save();
    return this.generateToken(user);
  }

  async login(email: string, password: string) {
    const user = await this.userModel.findOne({ email });
    if (!user) throw new Error('User not found');

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) return { error: 'Invalid password' };

    return this.generateToken(user);
  }

  async validateUser(payload: any) {
    if (!payload || !payload.sub) {
      return null;
    }
    const user = await this.userModel.findById(payload.sub).lean();
    return user || null;
  }

  private generateToken(user: any) {
    const payload = {
      sub: user._id,
      email: user.email,
      wallet: user.walletAddress,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user._id,
        email: user.email,
        walletAddress: user.walletAddress,
      },
    };
  }
}
