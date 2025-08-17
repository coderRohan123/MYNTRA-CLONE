"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const auth_module_1 = require("./auth.module");
const microservices_1 = require("@nestjs/microservices");
async function bootstrap() {
    const app = await core_1.NestFactory.createMicroservice(auth_module_1.AuthModule, {
        transport: microservices_1.Transport.REDIS,
        options: {
            url: process.env.REDIS_URL || 'redis://localhost:6379',
        },
    });
    await app.listen();
}
bootstrap();
//# sourceMappingURL=main.js.map