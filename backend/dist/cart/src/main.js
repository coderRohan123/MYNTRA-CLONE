"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const cart_module_1 = require("./cart.module");
const microservices_1 = require("@nestjs/microservices");
const dotenv = require("dotenv");
dotenv.config();
async function bootstrap() {
    const app = await core_1.NestFactory.createMicroservice(cart_module_1.CartModule, {
        transport: microservices_1.Transport.REDIS,
        options: {
            url: process.env.REDIS_URL || 'redis://localhost:6379',
        },
    });
    await app.listen();
}
bootstrap();
//# sourceMappingURL=main.js.map