import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1796720742043 implements MigrationInterface {
    name = 'InitialSchema1796720742043'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('USER', 'ADMIN')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "email" character varying NOT NULL, "password" character varying NOT NULL, "role" "public"."users_role_enum" NOT NULL DEFAULT 'USER', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "holdings" ("id" SERIAL NOT NULL, "userId" integer NOT NULL, "symbol" character varying NOT NULL, "quantity" integer NOT NULL, "buyPrice" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_df4e42f95014be15a4ccc8547c0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "holdings" ADD CONSTRAINT "FK_d6f2b7c9389ff23f917f7220b02" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "holdings" DROP CONSTRAINT "FK_d6f2b7c9389ff23f917f7220b02"`);
        await queryRunner.query(`DROP TABLE "holdings"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
    }

}
