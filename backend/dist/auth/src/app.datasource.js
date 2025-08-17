"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
const role_entity_1 = require("./entities/role.entity");
const user_role_entity_1 = require("./entities/user-role.entity");
const refresh_token_entity_1 = require("./entities/refresh-token.entity");
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '124242',
    database: process.env.DB_NAME || 'authdb',
    entities: [user_entity_1.User, refresh_token_entity_1.RefreshToken, role_entity_1.Role, user_role_entity_1.UserRole],
    synchronize: false,
});
//# sourceMappingURL=app.datasource.js.map