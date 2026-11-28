# Rapport hebdomadaire pour les profs (à activer par Aloys)

Rien n'est actif tant que tu n'as pas fait ces étapes (le code est dans le dépôt, mais rien n'est déployé).

1. SQL : exécuter `supabase/migrations/add_weekly_report.sql` dans l'éditeur SQL de Supabase.
2. Déployer la fonction : `supabase functions deploy weekly-report --no-verify-jwt`.
3. Secrets de la fonction : `WEEKLY_REPORT_ENABLED=true`, `RESEND_API_KEY` (le même compte Resend que pour les codes ESADE), `REPORT_FROM="Qwebbo <no-reply@qwebbo.com>"`, `CRON_SECRET` (une longue chaîne aléatoire).
4. Planification (SQL, tous les lundis à 7 h) :
```sql
select cron.schedule('weekly-report', '0 7 * * 1', $$
  select net.http_post('https://<projet>.supabase.co/functions/v1/weekly-report',
    headers := jsonb_build_object('Authorization', 'Bearer <CRON_SECRET>'))
$$);
```
Ce que reçoit le prof : pour chaque cours publié avec au moins 5 élèves actifs sur 7 jours, les 5 questions les plus ratées (au moins 5 réponses chacune). Données agrégées, aucun nom d'élève.
Limite : cela concerne les cours créés dans l'espace prof. Les cours ESADE intégrés au site n'ont pas de propriétaire e-mail ; leurs profs voient les statistiques dans l'espace prof.
