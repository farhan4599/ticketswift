import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';
import { REDIS_CLIENT } from '../common/redis/redis.constants';
import { CreateEventDto } from './dto/create-event.dto';
import { QueryEventsDto } from './dto/query-events.dto';

const EVENT_CACHE_TTL_SECONDS = 60;

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  async findAll(query: QueryEventsDto): Promise<{
    data: Awaited<ReturnType<typeof this.prisma.event.findMany>>;
    meta: { total: number; page: number; limit: number; totalPages: number };
  }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const now = new Date();

    const [data, total] = await Promise.all([
      this.prisma.event.findMany({
        where: { date: { gt: now } },
        orderBy: { date: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.event.count({
        where: { date: { gt: now } },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    this.logger.debug(
      `Found ${data.length} events (page ${page}/${totalPages})`,
    );

    return {
      data,
      meta: { total, page, limit, totalPages },
    };
  }

  async findOne(
    id: string,
  ): Promise<Awaited<ReturnType<typeof this.prisma.event.findUnique>>> {
    const cacheKey = `event:${id}`;

    const cached = await this.redis.get(cacheKey);
    if (cached) {
      this.logger.debug(`Cache HIT for ${cacheKey}`);
      return JSON.parse(cached);
    }

    this.logger.debug(`Cache MISS for ${cacheKey}`);

    const event = await this.prisma.event.findUnique({
      where: { id },
    });

    if (!event) {
      throw new NotFoundException(`Event with ID "${id}" not found`);
    }

    await this.redis.set(
      cacheKey,
      JSON.stringify(event),
      'EX',
      EVENT_CACHE_TTL_SECONDS,
    );
    this.logger.debug(
      `Cached ${cacheKey} with ${EVENT_CACHE_TTL_SECONDS}s TTL`,
    );

    return event;
  }

  async create(
    dto: CreateEventDto,
  ): Promise<Awaited<ReturnType<typeof this.prisma.event.create>>> {
    const event = await this.prisma.event.create({
      data: {
        title: dto.title,
        description: dto.description,
        date: new Date(dto.date),
        venue: dto.venue,
        totalTickets: dto.totalTickets,
        availableTickets: dto.totalTickets,
        price: dto.price,
      },
    });

    this.logger.log(`Created event "${event.title}" (${event.id})`);
    return event;
  }

  async update(
    id: string,
    dto: Partial<CreateEventDto>,
  ): Promise<Awaited<ReturnType<typeof this.prisma.event.update>>> {
    const updateData: Record<string, unknown> = { ...dto };

    if (dto.date) {
      updateData.date = new Date(dto.date);
    }

    const event = await this.prisma.event.update({
      where: { id },
      data: updateData,
    });

    const cacheKey = `event:${id}`;
    await this.redis.del(cacheKey);
    this.logger.debug(`Invalidated cache for ${cacheKey}`);

    this.logger.log(`Updated event "${event.title}" (${event.id})`);
    return event;
  }
}
