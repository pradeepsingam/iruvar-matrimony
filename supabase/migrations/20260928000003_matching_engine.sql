-- Migration for Matching Engine

CREATE TYPE profile_match_result AS (
    profile_id UUID,
    public_id VARCHAR,
    first_name VARCHAR,
    last_name VARCHAR,
    gender VARCHAR,
    date_of_birth DATE,
    height_cm SMALLINT,
    current_country VARCHAR,
    current_district VARCHAR,
    current_city VARCHAR,
    occupation VARCHAR,
    photo_object_key VARCHAR,
    match_score INTEGER,
    matched_criteria TEXT[],
    different_criteria TEXT[]
);

CREATE OR REPLACE FUNCTION get_profile_matches(
    p_profile_uuid UUID,
    p_limit INTEGER DEFAULT 10,
    p_offset INTEGER DEFAULT 0
)
RETURNS SETOF profile_match_result
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_prefs partner_preferences%ROWTYPE;
    v_my_profile profiles%ROWTYPE;
    v_applicable_weight INTEGER;
BEGIN
    -- Fetch the requesting user's preferences
    SELECT * INTO v_prefs FROM partner_preferences WHERE profile_id = p_profile_uuid;
    SELECT * INTO v_my_profile FROM profiles WHERE id = p_profile_uuid;
    
    -- If no preferences or profile, return empty
    IF v_my_profile IS NULL THEN
        RETURN;
    END IF;

    -- Calculate total applicable weight based on what they specified
    v_applicable_weight := 0;
    IF v_prefs.age_min IS NOT NULL OR v_prefs.age_max IS NOT NULL THEN v_applicable_weight := v_applicable_weight + 20; END IF;
    IF v_prefs.religion_ids IS NOT NULL AND array_length(v_prefs.religion_ids, 1) > 0 THEN v_applicable_weight := v_applicable_weight + 15; END IF;
    IF v_prefs.countries IS NOT NULL AND array_length(v_prefs.countries, 1) > 0 THEN v_applicable_weight := v_applicable_weight + 15; END IF;
    IF v_prefs.districts IS NOT NULL AND array_length(v_prefs.districts, 1) > 0 THEN v_applicable_weight := v_applicable_weight + 10; END IF;
    IF v_prefs.community_ids IS NOT NULL AND array_length(v_prefs.community_ids, 1) > 0 THEN v_applicable_weight := v_applicable_weight + 10; END IF;
    IF v_prefs.education_levels IS NOT NULL AND array_length(v_prefs.education_levels, 1) > 0 THEN v_applicable_weight := v_applicable_weight + 10; END IF;
    IF v_prefs.marital_statuses IS NOT NULL AND array_length(v_prefs.marital_statuses, 1) > 0 THEN v_applicable_weight := v_applicable_weight + 10; END IF;
    IF v_prefs.occupations IS NOT NULL AND array_length(v_prefs.occupations, 1) > 0 THEN v_applicable_weight := v_applicable_weight + 5; END IF;
    IF v_prefs.height_min_cm IS NOT NULL OR v_prefs.height_max_cm IS NOT NULL THEN v_applicable_weight := v_applicable_weight + 5; END IF;

    -- If no preferences set at all, we can't really score. Just return 0 score matches or fallback to default
    IF v_applicable_weight = 0 THEN
        v_applicable_weight := 1; -- avoid division by zero
    END IF;

    RETURN QUERY
    WITH candidate_scores AS (
        SELECT 
            c.id AS profile_id,
            c.public_id,
            c.first_name,
            c.last_name,
            c.gender,
            c.date_of_birth,
            c.height_cm,
            c.current_country,
            c.current_district,
            c.current_city,
            c.marital_status,
            c.religion_id,
            c.community_id,
            edu.qualification_level,
            edu.occupation,
            pph.object_key AS photo_object_key,
            
            -- Age Score
            CASE 
                WHEN (v_prefs.age_min IS NULL AND v_prefs.age_max IS NULL) THEN 0
                WHEN (v_prefs.age_min IS NULL OR (EXTRACT(YEAR FROM age(c.date_of_birth)) >= v_prefs.age_min)) 
                 AND (v_prefs.age_max IS NULL OR (EXTRACT(YEAR FROM age(c.date_of_birth)) <= v_prefs.age_max))
                THEN 20 ELSE 0 
            END AS score_age,

            -- Religion Score
            CASE 
                WHEN (v_prefs.religion_ids IS NULL OR array_length(v_prefs.religion_ids, 1) IS NULL) THEN 0
                WHEN c.religion_id = ANY(v_prefs.religion_ids) THEN 15 ELSE 0 
            END AS score_religion,

            -- Country Score
            CASE 
                WHEN (v_prefs.countries IS NULL OR array_length(v_prefs.countries, 1) IS NULL) THEN 0
                WHEN c.current_country = ANY(v_prefs.countries) THEN 15 ELSE 0 
            END AS score_country,

            -- District Score
            CASE 
                WHEN (v_prefs.districts IS NULL OR array_length(v_prefs.districts, 1) IS NULL) THEN 0
                WHEN c.current_district = ANY(v_prefs.districts) THEN 10 ELSE 0 
            END AS score_district,

            -- Community Score
            CASE 
                WHEN (v_prefs.community_ids IS NULL OR array_length(v_prefs.community_ids, 1) IS NULL) THEN 0
                WHEN c.community_id = ANY(v_prefs.community_ids) THEN 10 ELSE 0 
            END AS score_community,

            -- Education Score
            CASE 
                WHEN (v_prefs.education_levels IS NULL OR array_length(v_prefs.education_levels, 1) IS NULL) THEN 0
                WHEN edu.qualification_level = ANY(v_prefs.education_levels) THEN 10 ELSE 0 
            END AS score_education,

            -- Marital Status Score
            CASE 
                WHEN (v_prefs.marital_statuses IS NULL OR array_length(v_prefs.marital_statuses, 1) IS NULL) THEN 0
                WHEN c.marital_status = ANY(v_prefs.marital_statuses) THEN 10 ELSE 0 
            END AS score_marital,

            -- Occupation Score
            CASE 
                WHEN (v_prefs.occupations IS NULL OR array_length(v_prefs.occupations, 1) IS NULL) THEN 0
                WHEN edu.occupation = ANY(v_prefs.occupations) THEN 5 ELSE 0 
            END AS score_occupation,

            -- Height Score
            CASE 
                WHEN (v_prefs.height_min_cm IS NULL AND v_prefs.height_max_cm IS NULL) THEN 0
                WHEN (v_prefs.height_min_cm IS NULL OR c.height_cm >= v_prefs.height_min_cm)
                 AND (v_prefs.height_max_cm IS NULL OR c.height_cm <= v_prefs.height_max_cm)
                THEN 5 ELSE 0 
            END AS score_height
            
        FROM profiles c
        LEFT JOIN profile_education edu ON edu.profile_id = c.id
        LEFT JOIN profile_photos pph ON pph.profile_id = c.id AND pph.is_primary = true
        WHERE c.id != p_profile_uuid
          AND c.verification_status = 'verified'
          AND c.account_status = 'active'
          AND c.searchable = true
          AND (c.gender != v_my_profile.gender) -- Only opposite gender
    )
    SELECT 
        cs.profile_id,
        cs.public_id,
        cs.first_name,
        cs.last_name,
        cs.gender,
        cs.date_of_birth,
        cs.height_cm,
        cs.current_country,
        cs.current_district,
        cs.current_city,
        cs.occupation,
        cs.photo_object_key,
        
        -- Normalize score based on applicable weight, map to 0-100
        ((cs.score_age + cs.score_religion + cs.score_country + cs.score_district + 
          cs.score_community + cs.score_education + cs.score_marital + 
          cs.score_occupation + cs.score_height) * 100 / v_applicable_weight)::INTEGER AS match_score,
          
        -- Matched criteria
        ARRAY_REMOVE(ARRAY[
            CASE WHEN cs.score_age > 0 THEN 'Age' ELSE NULL END,
            CASE WHEN cs.score_religion > 0 THEN 'Religion' ELSE NULL END,
            CASE WHEN cs.score_country > 0 THEN 'Country' ELSE NULL END,
            CASE WHEN cs.score_district > 0 THEN 'District' ELSE NULL END,
            CASE WHEN cs.score_community > 0 THEN 'Community' ELSE NULL END,
            CASE WHEN cs.score_education > 0 THEN 'Education' ELSE NULL END,
            CASE WHEN cs.score_marital > 0 THEN 'Marital Status' ELSE NULL END,
            CASE WHEN cs.score_occupation > 0 THEN 'Occupation' ELSE NULL END,
            CASE WHEN cs.score_height > 0 THEN 'Height' ELSE NULL END
        ], NULL)::TEXT[] AS matched_criteria,
        
        -- Different criteria (only if applicable but scored 0)
        ARRAY_REMOVE(ARRAY[
            CASE WHEN (v_prefs.age_min IS NOT NULL OR v_prefs.age_max IS NOT NULL) AND cs.score_age = 0 THEN 'Preferred Age' ELSE NULL END,
            CASE WHEN (v_prefs.religion_ids IS NOT NULL AND array_length(v_prefs.religion_ids, 1) > 0) AND cs.score_religion = 0 THEN 'Preferred Religion' ELSE NULL END,
            CASE WHEN (v_prefs.countries IS NOT NULL AND array_length(v_prefs.countries, 1) > 0) AND cs.score_country = 0 THEN 'Preferred Country' ELSE NULL END,
            CASE WHEN (v_prefs.districts IS NOT NULL AND array_length(v_prefs.districts, 1) > 0) AND cs.score_district = 0 THEN 'Preferred District' ELSE NULL END,
            CASE WHEN (v_prefs.community_ids IS NOT NULL AND array_length(v_prefs.community_ids, 1) > 0) AND cs.score_community = 0 THEN 'Preferred Community' ELSE NULL END,
            CASE WHEN (v_prefs.education_levels IS NOT NULL AND array_length(v_prefs.education_levels, 1) > 0) AND cs.score_education = 0 THEN 'Preferred Education' ELSE NULL END,
            CASE WHEN (v_prefs.marital_statuses IS NOT NULL AND array_length(v_prefs.marital_statuses, 1) > 0) AND cs.score_marital = 0 THEN 'Preferred Marital Status' ELSE NULL END,
            CASE WHEN (v_prefs.occupations IS NOT NULL AND array_length(v_prefs.occupations, 1) > 0) AND cs.score_occupation = 0 THEN 'Preferred Occupation' ELSE NULL END,
            CASE WHEN (v_prefs.height_min_cm IS NOT NULL OR v_prefs.height_max_cm IS NOT NULL) AND cs.score_height = 0 THEN 'Preferred Height' ELSE NULL END
        ], NULL)::TEXT[] AS different_criteria

    FROM candidate_scores cs
    ORDER BY match_score DESC, cs.profile_id
    LIMIT p_limit OFFSET p_offset;
END;
$$;
