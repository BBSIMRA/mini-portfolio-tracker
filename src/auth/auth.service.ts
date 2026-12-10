import { CreateUserDto } from '../users/dto/create-user.dto';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
    constructor(private readonly usersService: UsersService) {}

  async signup(dto: CreateUserDto): Promise<User> {
    return this.usersService.create(dto);
  }
}
