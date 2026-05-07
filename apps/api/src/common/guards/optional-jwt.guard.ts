import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  override handleRequest<TUser = any>(_err: unknown, user: any, _info: unknown, _ctx: ExecutionContext): TUser {
    return user || null;
  }
}
