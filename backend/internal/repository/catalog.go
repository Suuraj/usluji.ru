package repository

const categoryFilter = `
		AND ($8::text IN ('', 'other') OR activity ~ ($9::json ->> $8))
		AND ($8 = '' OR $8 = COALESCE((
			SELECT key
			FROM json_each_text($9::json) WITH ORDINALITY
			CROSS JOIN LATERAL regexp_matches(activity, '(' || value || ')') AS hit
			ORDER BY strpos(activity, hit[1]), ordinality
			LIMIT 1
		), 'other'))`
