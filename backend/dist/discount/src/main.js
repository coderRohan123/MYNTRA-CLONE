"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const discount_module_1 = require("./discount.module");
const microservices_1 = require("@nestjs/microservices");
async function bootstrap() {
    const app = await core_1.NestFactory.createMicroservice(discount_module_1.DiscountModule, {
        transport: microservices_1.Transport.REDIS,
        options: {
            url: process.env.REDIS_URL || 'redis://localhost:6379',
        },
    });
    await app.listen();
}
bootstrap();
//# sourceMappingURL=main.js.map