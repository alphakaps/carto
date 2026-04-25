---
name: Carto Guinea — project structure and ports
description: Full-stack cartography platform for Guinea. 4 apps, ports, tech stack, and key details.
type: project
---

National cartography platform for Guinea — lets users trace roads, avenues, highways and cities with auto-detected GPS coordinates. Contributions go through admin review before appearing on the public map.

**Why:** Guinea has no formal street addressing system; this builds the first national reference.

## Apps and ports

| Folder | Port | Stack | Role |
|---|---|---|---|
| `website/` | 7000 | Next.js | Public landing page + public map (French) |
| `user-dashboard/` | 7001 | Next.js | Authenticated user app — draw roads, contributions, profile |
| `admin-dashboard/` | 7002 | Next.js | Admin-only — review queue, user management, map view |
| `api/` | 7003 | Node.js + Express + TypeScript | REST API |

## How to apply
- All frontend env vars point to `NEXT_PUBLIC_API_URL=http://localhost:7003/api`
- Admin dashboard enforces `role === "admin"` at login
- User dashboard has review queue too (for logged-in admins using that app)

## Infrastructure
- PostgreSQL with PostGIS (local Homebrew or docker-compose `postgis/postgis:16-3.4-alpine`)
- Redis (local Homebrew — password in `/opt/homebrew/etc/redis.conf`)
- `api/.env` has the correct Redis password already set
- Docker not running — all services are local Homebrew installs

## Data model key points
- Single shared map of Guinea (no per-user maps)
- `features` table: PostGIS geometry, name, type, region, prefecture, status (pending/approved/rejected)
- Feature types: road, avenue, highway, city, district
- Contribution workflow: pending → admin approves/rejects → appears on public map

## Guinea regions
Boké, Conakry, Faranah, Kankan, Kindia, Labé, Mamou, N'Zérékoré
