<h1 align="center">
  <img src=".github/banner.svg" alt="Ditherd" width="100%">
</h1>

A full stack app where users can find games, rate, and log them.

### Stack
- **Frontend**: [TypeScript](https://www.typescriptlang.org), [Next.js](https://nextjs.org), [Tailwind CSS](https://tailwindcss.com)
- **Backend**: [TypeScript](https://www.typescriptlang.org), [Bun](https://bun.com)
- **Database**: [PostgreSQL](https://www.postgresql.org)
- **Game data**: [IGDB API](https://api-docs.igdb.com)

### Why I split it up
This started as a single Next.js app. I refactored it into a separate frontend, backend, and database
to better understand the moving parts and architecture of the project, and to allow for scaling in the
future, with the possibility of a mobile app.

### Status
Currently working on the beta with a number of features working, such as:
- Game search and game pages
- Marking games as played
- Ratings and written reviews, with average scores
- Accounts and login
- User pages to view someone's library and reviews
- Home page with recent activity from everyone

### Roadmap

**Beta**
- [x] Search, game pages, ratings and reviews
- [x] User pages and recent activity
- [x] Styling that works on phones
- [ ] Logo and favicon
- [ ] Deploy and invite the first few users

**After the beta**
- [ ] Popular games on the home page
- [ ] Password reset by email
- [ ] Settings page
- [ ] Profile pictures, bios and follows
- [ ] Lists of games
- [ ] Finish dates on reviews
- [ ] Likes and comments
- [ ] Mobile app
