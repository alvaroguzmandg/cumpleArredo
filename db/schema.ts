import {sqliteTable,text,integer,uniqueIndex} from 'drizzle-orm/sqlite-core';
export const birthdays=sqliteTable('birthday_additions',{
 id:text('id').primaryKey(),
 firstName:text('first_name').notNull(),
 lastName:text('last_name').notNull(),
 name:text('name').notNull(),
 email:text('email').notNull(),
 nameKey:text('name_key').notNull(),
 day:integer('day').notNull(),
 month:integer('month').notNull(),
 createdAt:text('created_at').notNull(),
},table=>[uniqueIndex('birthday_email_unique').on(table.email),uniqueIndex('birthday_name_date_unique').on(table.nameKey,table.day,table.month)]);
