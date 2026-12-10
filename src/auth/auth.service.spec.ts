import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService.login', () => {
  let service: AuthService;
  const usersService = { findByEmailWithPassword: jest.fn() };
  const jwtService = { signAsync: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('returns a token for the right password', async () => {
    const hash = await bcrypt.hash('Secret123', 4);
    usersService.findByEmailWithPassword.mockResolvedValue({
      id: 1,
      email: 'asha@example.com',
      role: 'USER',
      password: hash,
    });
    jwtService.signAsync.mockResolvedValue('fake-token');

    const result = await service.login({
      email: 'asha@example.com',
      password: 'Secret123',
    });

    expect(result).toEqual({ accessToken: 'fake-token' });
    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: 1,
      email: 'asha@example.com',
      role: 'USER',
    });
  });

  it('fails for a wrong password', async () => {
    const hash = await bcrypt.hash('Secret123', 4);
    usersService.findByEmailWithPassword.mockResolvedValue({
      id: 1,
      email: 'asha@example.com',
      role: 'USER',
      password: hash,
    });

    await expect(
      service.login({ email: 'asha@example.com', password: 'WrongPass1' }),
    ).rejects.toThrow(new UnauthorizedException('Invalid credentials'));
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('fails for an unknown email with the same error', async () => {
    usersService.findByEmailWithPassword.mockResolvedValue(null);

    await expect(
      service.login({ email: 'nobody@example.com', password: 'Secret123' }),
    ).rejects.toThrow(new UnauthorizedException('Invalid credentials'));
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });
});