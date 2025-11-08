-- CreateTable
CREATE TABLE "public"."File_Storage" (
    "id" SERIAL NOT NULL,
    "filename" TEXT NOT NULL,
    "content" BYTEA NOT NULL,
    "authorId" INTEGER NOT NULL,

    CONSTRAINT "File_Storage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Users" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,

    CONSTRAINT "Users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Blogs" (
    "id" SERIAL NOT NULL,
    "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "authorId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "data" TEXT NOT NULL,
    "anonymous" BOOLEAN NOT NULL,
    "private" BOOLEAN NOT NULL,

    CONSTRAINT "Blogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Commits" (
    "id" SERIAL NOT NULL,
    "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "author" TEXT NOT NULL,
    "data" TEXT NOT NULL,
    "blogId" INTEGER NOT NULL,

    CONSTRAINT "Commits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."publicstorage" (
    "id" SERIAL NOT NULL,
    "time" TIMESTAMP(3) NOT NULL,
    "author" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "data" TEXT NOT NULL,
    "commit" TEXT,
    "anonymous" BOOLEAN NOT NULL,

    CONSTRAINT "publicstorage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Users_username_key" ON "public"."Users"("username");

-- AddForeignKey
ALTER TABLE "public"."File_Storage" ADD CONSTRAINT "File_Storage_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Blogs" ADD CONSTRAINT "Blogs_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Commits" ADD CONSTRAINT "Commits_blogId_fkey" FOREIGN KEY ("blogId") REFERENCES "public"."Blogs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
