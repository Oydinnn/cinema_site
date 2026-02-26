import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { MoviesService } from './movies.service';
import { Role } from '@prisma/client';
import { Authguard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { CreateMovieDto } from './dto/create-movies.dto';
import type { Request } from 'express';
import { PaginationDto } from 'src/auth/dto/pagination.dto';
import { UpdateMovieDto } from './dto/update-movies.dto';

@ApiBearerAuth()
@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  // get all and pageination

  @UseGuards(Authguard)
  @Get()
  getAllMovies(@Query() pagination: PaginationDto) {
    return this.moviesService.getAllMovies(pagination);
  }

  // post
  @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Post()
  createMovies(
    @Body() payload: CreateMovieDto, 
    @Req() req: Request
  ) {
    const userId = req['user'];
    return this.moviesService.createMovies(payload, userId);
  }

  // UPDATE
  @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Patch('movie/:id')
  updateMovie(
    @Body() payload: UpdateMovieDto,
    @Req() req: Request,
    @Param('id') id: string,
  ) {
    const userId = req['user'].sub;
    return this.moviesService.updateMovie(payload, userId, id);
  }

  // DELETE
  @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Delete('movie/:id')
  deleteMovie(
    @Param('id') id: string
  ) {
    return this.moviesService.deleteMovie(id);
  }
}

// "title": "Qasoskorlar: Abadiyat Jangi",
//   "slug": "qasoskorlar-abadiyat-jangi",
//   "description": "string",
//   "releaseYear": 2018,
//   "durationMinutes": Lorem Ipsum is simply dummy text of the printing and typesetting industry.,
//   "posterUrl": "https://example.com/posters/infinity-war.jpg",
//   "rating": 8.5,
//   "subscriptionType": "free",
//   "categoryIds": ["Action", "Adventure", "Sci-Fi"],
// );
