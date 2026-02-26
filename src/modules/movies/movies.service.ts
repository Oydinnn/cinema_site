import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateMovieDto } from './dto/create-movies.dto';
import { connect } from 'http2';
import { UpdateMovieDto } from './dto/update-movies.dto';

@Injectable()
export class MoviesService {
  constructor(private prisma: PrismaService) {}

  async getAllMovies(pagination) {
    const { page = 1, limit = 10 } = pagination;
    const movies = await this.prisma.movie.findMany({
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      success: true,
      data: movies,
    };
  }

  async createMovies(payload: CreateMovieDto, currentUser: { sub: string }) {
    // const creator = await this.prisma.user.findUnique({
    //   where: {
    //     id: currentUser.sub,
    //   },
    // });
    // console.log(creator);

    const movie = await this.prisma.movie.create({
      data: {
        title: payload.title,
        slug: payload.slug,
        posterUrl: payload.posterUrl,
        releaseYear: payload.releaseYear,
        rating: payload.rating,
        subscriptionType: payload.subscriptionType,
        description: payload.description,
        durationMinutes:payload.durationMinutes,
        movieCategories: payload.categoryIds
          ? {
              create: payload.categoryIds.map((id) => ({
                category: {
                  connect: { id },
                },
              })),
            }
          : undefined,

        createdBy: currentUser.sub,
      },
    });

    return {
      success: true,
      data: movie,
    };
  }

  async updateMovie(payload: UpdateMovieDto, userId: string, id: string) {
  const movie = await this.prisma.movie.findUnique({
    where: { id },
  });

  if (!movie) {
    throw new NotFoundException('Movie topilmadi');
  }

  return this.prisma.movie.update({
    where: { id },
    data: {
      ...(payload.title !== undefined && { title: payload.title }),
      ...(payload.slug !== undefined && { slug: payload.slug }),
      ...(payload.posterUrl !== undefined && { posterUrl: payload.posterUrl }),
      ...(payload.releaseYear !== undefined && { releaseYear: payload.releaseYear }),
      ...(payload.rating !== undefined && { rating: payload.rating }),
      ...(payload.description !== undefined && { description: payload.description }),
      ...(payload.durationMinutes !== undefined && { durationMinutes: payload.durationMinutes }),
      ...(payload.subscriptionType !== undefined && { subscriptionType: payload.subscriptionType }),

      ...(payload.categoryIds !== undefined && {
        movieCategories: {
          deleteMany: {}, 
          create: payload.categoryIds.map(id => ({
            category: { connect: { id } },
          })),
        },
      }),

      createdBy: userId,
    },
  });
}

  async deleteMovie(id: string) {
    const movie = await this.prisma.movie.findUnique({
      where: { id },
    });

    if (!movie) {
      throw new NotFoundException('movie topilmadi');
    }

    await this.prisma.movie.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'movie deleted',
    };
  }
}
