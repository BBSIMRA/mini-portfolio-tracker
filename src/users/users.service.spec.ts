import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  const repo = {
    findOne: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn((user) => Promise.resolve({ id: 1, ...user })),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: repo },
      ],
    }).compile();
    service = moduleRef.get(UsersService);
  });

  it('hashes the password before saving and does not return it', async () => {
    repo.findOne.mockResolvedValue(null);

    const result = await service.create({
      name: 'Asha',
      email: 'asha@example.com',
      password: 'Secret123',
    });

    const savedData = repo.create.mock.calls[0][0];
    expect(savedData.password).not.toBe('Secret123');
    expect(await bcrypt.compare('Secret123', savedData.password)).toBe(true);
    expect(result).not.toHaveProperty('password');
    expect(result.email).toBe('asha@example.com');
  });

  it('throws ConflictException when the email already exists', async () => {
    repo.findOne.mockResolvedValue({ id: 5, email: 'asha@example.com' });

    await expect(
      service.create({
        name: 'Asha',
        email: 'asha@example.com',
        password: 'Secret123',
      }),
    ).rejects.toThrow(ConflictException);
    expect(repo.save).not.toHaveBeenCalled();
  });
});