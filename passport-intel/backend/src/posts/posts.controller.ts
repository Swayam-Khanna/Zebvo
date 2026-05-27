import { Controller, Get, Post, Param, Query, Body, HttpCode, HttpStatus, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBody } from '@nestjs/swagger';
import { PostsService } from './posts.service';

class TranslatePostDto {
  targetLanguage: string;
}

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @ApiOperation({ summary: 'List all processed posts with advanced filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'platform', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'sentiment', required: false, type: String })
  @ApiQuery({ name: 'language', required: false, type: String })
  @ApiQuery({ name: 'showSpam', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'List of posts fetched successfully.' })
  async getPosts(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('platform') platform?: string,
    @Query('category') category?: string,
    @Query('sentiment') sentiment?: string,
    @Query('language') language?: string,
    @Query('showSpam') showSpam?: string,
  ) {
    return this.postsService.getPosts({
      page,
      limit,
      search,
      platform,
      category,
      sentiment,
      language,
      showSpam: showSpam === 'true',
    });
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get aggregated analytics for dashboard charts' })
  @ApiResponse({ status: 200, description: 'Aggregated stats calculated successfully.' })
  async getAnalytics() {
    return this.postsService.getAnalytics();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single post details by UUID' })
  @ApiResponse({ status: 200, description: 'Post details.' })
  @ApiResponse({ status: 404, description: 'Post not found.' })
  async getPostById(@Param('id') id: string) {
    const post = await this.postsService.getPostById(id);
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  @Post(':id/translate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Translate a specific post into a target language' })
  @ApiBody({ type: TranslatePostDto })
  @ApiResponse({ status: 200, description: 'Translation completed and post updated.' })
  async translatePost(@Param('id') id: string, @Body() body: TranslatePostDto) {
    try {
      return await this.postsService.translatePost(id, body.targetLanguage);
    } catch (e) {
      throw new NotFoundException(e.message);
    }
  }
}
