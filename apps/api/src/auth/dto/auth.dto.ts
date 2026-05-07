import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString()
  @MinLength(8)
  passwordConfirm!: string;

  @IsOptional()
  @IsString()
  fullName?: string;
}

export class LoginDto {
  @IsString()
  @IsNotEmpty()
  identifier!: string; // email or phone

  @IsString()
  @MinLength(8)
  password!: string;
}

export class VerifyCodeDto {
  @IsEnum(['EMAIL', 'PHONE'])
  kind!: 'EMAIL' | 'PHONE';

  @IsString()
  @Length(4, 8)
  code!: string;
}

export class ResendCodeDto {
  @IsEnum(['EMAIL', 'PHONE'])
  kind!: 'EMAIL' | 'PHONE';
}

export class ForgotPasswordDto {
  @IsEmail()
  email!: string;
}

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  token!: string;

  @IsString()
  @MinLength(8)
  newPassword!: string;
}

export class ChangePasswordDto {
  @IsString()
  @MinLength(8)
  oldPassword!: string;

  @IsString()
  @MinLength(8)
  newPassword!: string;
}

export class RefreshDto {
  @IsOptional()
  @IsString()
  refreshToken?: string;
}
