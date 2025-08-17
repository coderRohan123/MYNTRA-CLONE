"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const payment_module_1 = require("./payment.module");
const microservices_1 = require("@nestjs/microservices");
async function bootstrap() {
    const app = await core_1.NestFactory.createMicroservice(payment_module_1.PaymentModule, {
        transport: microservices_1.Transport.REDIS,
        options: {
            url: process.env.REDIS_URL || 'redis://localhost:6379',
        },
    });
    await app.listen();
}
bootstrap();
//# sourceMappingURL=main.js.map