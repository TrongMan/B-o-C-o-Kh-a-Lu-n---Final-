import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
} from '@nestjs/common';
import { ProductCertificationService } from './product-certification.service';

@Controller()
export class ProductCertificationController {
  constructor(private service: ProductCertificationService) {}

  // POST /products/:id/certifications
  @Post('products/:id/certifications')
  create(
    @Param('id') productId: number,
    @Body()
    body: {
      name: string;
      issuer?: string;
      fileUrl: string;
    },
  ) {
    return this.service.create(+productId, body);
  }

  // GET /products/:id/certifications
  @Get('products/:id/certifications')
  findByProduct(@Param('id') productId: number) {
    return this.service.findByProduct(+productId);
  }

  // DELETE /certifications/:id
  @Delete('certifications/:id')
  delete(@Param('id') id: number) {
    return this.service.delete(+id);
  }
}
