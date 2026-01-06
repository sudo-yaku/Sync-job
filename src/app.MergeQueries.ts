export const Merge_Queries = {
    PM_TASK_CATEGORY: `MERGE INTO opspm.pm_task_category ptc
    USING (
        SELECT DISTINCT category
        FROM iopadmin.PM_LIST_DETAILS_TMP
        WHERE category IS NOT NULL
        UNION
        SELECT DISTINCT category
        FROM iopadmin.PM_ACTUALS_DETAILS_V2_TMP
        WHERE category IS NOT NULL
        UNION
        SELECT DISTINCT category
        FROM iopadmin.PM_ACTUALS_LIST_DETAILS_TMP
        WHERE category IS NOT NULL
        UNION
        SELECT DISTINCT category
        FROM iopadmin.PM_LIST_DETAIL_UNIVERSE_TMP
        WHERE category IS NOT NULL
        UNION
        SELECT DISTINCT category
        FROM iopadmin.PM_TEMPLATES_DETAILS_V2_TMP
        WHERE category IS NOT NULL
    ) scr
    ON (ptc.category_name = scr.category)
    WHEN NOT MATCHED THEN
        INSERT (category_name)
        VALUES (scr.category)
    `,

    PM_STATUS: `MERGE INTO opspm.PM_STATUS ps
USING (
    SELECT DISTINCT status AS status_id
    FROM PM_ACTUALS_DETAILS_V2_TMP
    WHERE status IS NOT NULL
    UNION
    SELECT DISTINCT defaultstatus AS status_id
    FROM PM_ACTUALS_DETAILS_V2_TMP
    WHERE defaultstatus IS NOT NULL
    UNION
    SELECT DISTINCT status AS status_id
    FROM PM_ACTUALS_LIST_DETAILS_TMP
    WHERE status IS NOT NULL
    UNION
    SELECT DISTINCT defaultstatus AS status_id
    FROM PM_ACTUALS_LIST_DETAILS_TMP
    WHERE defaultstatus IS NOT NULL
    UNION
    SELECT DISTINCT defaultstatus AS status_id
    FROM PM_LIST_DETAIL_UNIVERSE_TMP
    WHERE defaultstatus IS NOT NULL
    UNION
    SELECT DISTINCT defaultstatus AS status_id
    FROM PM_LIST_DETAILS_TMP
    WHERE defaultstatus IS NOT NULL
) src
ON (ps.status_id = src.status_id)
WHEN NOT MATCHED THEN
    INSERT (status_id, status_name)
    VALUES (
        src.status_id,
        CASE
            WHEN src.status_id = 'I' THEN 'Incomplete'
            WHEN src.status_id = 'F' THEN 'Fail'
            WHEN src.status_id = 'P' THEN 'Pass'
            WHEN src.status_id = 'NA' THEN 'Not Applicable'
            ELSE NULL 
        END
    )`,

    PM_FREQUENCY: `MERGE INTO opspm.PM_FREQUENCY pf
    USING (
        SELECT DISTINCT frequency
        FROM PM_ACTUALS_HEADER_V2_TMP
        WHERE frequency IS NOT NULL
        UNION
        SELECT DISTINCT frequency
        FROM PM_ACTUALS_LIST_HEADER_TMP
        WHERE frequency IS NOT NULL
        UNION
        SELECT DISTINCT frequency
        FROM PM_ACTUALS_USERID_INDEX_TMP
        WHERE frequency IS NOT NULL
        UNION
        SELECT DISTINCT frequency
        FROM iopadmin.PM_LIST_DETAIL_UNIVERSE_TMP
        WHERE frequency IS NOT NULL
        UNION
        SELECT DISTINCT frequency
        FROM PM_LIST_HEADER_TMP
        WHERE frequency IS NOT NULL
        UNION
        SELECT DISTINCT frequency
        FROM PM_TEMPLATES_HEADER_V2_TMP
        WHERE frequency IS NOT NULL
    ) src
    ON (pf.frequency_name = src.frequency)
    WHEN NOT MATCHED THEN
        INSERT (frequency_name)
        VALUES (src.frequency)
    `,
  PM_SPECIFIC_DATA: ` MERGE INTO opspm.PM_SPECIFIC_DATA psd
  USING (
      SELECT DISTINCT specifictask, specifictask_value
      FROM PM_ACTUALS_DETAILS_V2_TMP
      WHERE specifictask IS NOT NULL AND specifictask_value IS NOT NULL
      UNION
      SELECT DISTINCT specifictask, specifictask_value
      FROM PM_ACTUALS_LIST_DETAILS_TMP
      WHERE specifictask IS NOT NULL AND specifictask_value IS NOT NULL
      UNION
      SELECT DISTINCT specifictask, NULL AS specifictask_value
      FROM PM_LIST_DETAIL_UNIVERSE_TMP
      WHERE specifictask IS NOT NULL
      UNION
      SELECT DISTINCT specifictask, NULL AS specifictask_value
      FROM PM_LIST_DETAILS_TMP
      WHERE specifictask IS NOT NULL
      UNION
      SELECT DISTINCT specifictask, NULL AS specifictask_value
      FROM PM_TEMPLATES_DETAILS_V2_TMP
      WHERE specifictask IS NOT NULL
  ) src
  ON (psd.SPECIFIC_DATA_NAME = src.specifictask)
  WHEN NOT MATCHED THEN
      INSERT (SPECIFIC_DATA_NAME, specific_data_value)
      VALUES (src.specifictask, src.specifictask_value)
  `,

  PM_TASK_LIST_ITEM: `MERGE INTO opspm.PM_TASK_LIST_ITEM pti
  USING (
      SELECT 
          a.taskname, 
          a.helptext, 
          b.category_id, 
          c.specific_data_id, 
          a.isdisabled, 
          a.minutes_est, 
          a.ishqtask, 
          a.isoptional, 
          NULL AS comments, 
          a.appliesto_site, 
          a.appliesto_switch, 
          d.frequency_id, 
          a.startdate, 
          a.stopdate, 
          a.defaultstatus, 
          a.aws_mec, 
          a.mec_google, 
          a.mec_microsoft, 
          a.meta_createdby, 
          a.meta_lastupdateby, 
          a.meta_createddate, 
          a.meta_lastupdatedate, 
          a.meta_universalid
      FROM 
          iopadmin.pm_list_detail_universe_TMP a 
      JOIN 
          opspm.PM_TASK_CATEGORY b ON a.category = b.category_name
      LEFT OUTER JOIN 
          opspm.PM_SPECIFIC_DATA c ON a.specifictask = c.SPECIFIC_DATA_NAME
      LEFT OUTER JOIN 
          opspm.PM_FREQUENCY d ON a.frequency = d.frequency_name
      WHERE 
          a.taskname IS NOT NULL 
          AND a.helptext IS NOT NULL 
          AND b.category_id IS NOT NULL 
          AND c.specific_data_id IS NOT NULL 
          AND d.frequency_id IS NOT NULL
        ) src
        ON (pti.TASK_NAME = src.taskname)
        WHEN NOT MATCHED THEN
            INSERT (
                TASK_NAME, HELP_TEXT, CATEGORY_ID, SPECIFIC_DATA_ID, IS_DISABLED, MINUTES_EST, IS_HQ, IS_OPTIONAL, COMMENTS, APPLIES_TO_SITE, APPLIES_TO_SWITCH, FREQUENCY_ID, START_DATE, STOP_DATE, DEFAULT_STATUS_ID, AWS_MEC, GOOGLE_MEC, MICROSOFT_MEC, META_CREATED_BY, META_LAST_UPDATED_BY, META_CREATED_DATE, META_LAST_UPDATED_DATE, META_UNIVERSAL_ID
            )
            VALUES (
                src.taskname, src.helptext, src.category_id, src.specific_data_id, src.isdisabled, src.minutes_est, src.ishqtask, src.isoptional, src.comments, src.appliesto_site, src.appliesto_switch, src.frequency_id, src.startdate, src.stopdate, src.defaultstatus, src.aws_mec, src.mec_google, src.mec_microsoft, src.meta_createdby, src.meta_lastupdateby, src.meta_createddate, src.meta_lastupdatedate, src.meta_universalid
      )`,

  
      PM_TASK_AVAILABLE_STATUS_ITEM: `MERGE INTO opspm.PM_TASK_AVAILABLE_STATUS_ITEM ptasi
      USING (
          SELECT 
              b.task_id AS task_id,
              TRIM(REGEXP_SUBSTR(a.AVAILABLESTATUSES, '[^ ¤]+', 1, LEVEL)) AS status_id
          FROM 
              PM_LIST_DETAIL_UNIVERSE_TMP a
          JOIN 
              opspm.pm_task_list_item b ON a.taskname = b.task_name
          WHERE 
              a.AVAILABLESTATUSES IS NOT NULL AND a.AVAILABLESTATUSES <> ''
          CONNECT BY 
              PRIOR a.taskname = a.taskname 
              AND PRIOR DBMS_RANDOM.VALUE IS NOT NULL 
              AND LEVEL <= LENGTH(REGEXP_REPLACE(a.AVAILABLESTATUSES, '[^ ¤]+')) / 2 + 1
          ORDER BY 
              b.task_id, LEVEL
      ) src
      ON (ptasi.task_id = src.task_id AND ptasi.status_id = src.status_id)
      WHEN NOT MATCHED THEN
          INSERT (task_id, status_id)
          VALUES (src.task_id, src.status_id)`,
    
  PM_LIST_TEMPLATE: `MERGE INTO opspm.PM_LIST_TEMPLATE plt
USING (
    SELECT *
    FROM (
        SELECT
            h.LISTNAME AS template_name,
            h.DESCRIPTION AS template_desc,
            h.ISDISABLED,
            h.SITE_FUNCTION AS location_type,
            h.BRAND AS switch_brand,
            h.EQUIP_TYPE AS site_equipment_type,
            h.STARTDATE,
            h.STOPDATE,
            f.frequency_id,
            d.ISOPTIONAL AS is_optional,
            h.META_CREATEDBY AS meta_created_by,
            h.META_LASTUPDATEBY AS meta_last_updated_by,
            h.META_CREATEDDATE AS meta_created_date,
            h.META_LASTUPDATEDATE AS meta_last_updated_date,
            ROW_NUMBER() OVER (
                PARTITION BY h.LISTNAME, h.BRAND 
                ORDER BY h.META_LASTUPDATEDATE DESC
            ) AS rn
        FROM
            iopadmin.PM_LIST_HEADER_TMP h
        LEFT OUTER JOIN
            opspm.PM_FREQUENCY f ON h.FREQUENCY = f.frequency_name
        LEFT OUTER JOIN
            iopadmin.PM_LIST_DETAILS_TMP d ON h.META_UNIVERSALID = d.SOURCE_UNIVERSALID
    ) filtered_src
    WHERE filtered_src.rn = 1
) src
ON (
    (plt.TEMPLATE_NAME = src.template_name AND plt.SWITCH_BRAND = src.switch_brand) OR
    (plt.TEMPLATE_NAME = src.template_name AND src.switch_brand IS NULL AND plt.SWITCH_BRAND IS NULL)
)
WHEN NOT MATCHED THEN
    INSERT (
        TEMPLATE_NAME, TEMPLATE_DESC, IS_DISABLED, LOCATION_TYPE, SWITCH_BRAND, SITE_EQUIPMENT_TYPE, START_DATE, STOP_DATE, FREQUENCY_ID, IS_OPTIONAL, META_CREATED_BY, META_LAST_UPDATED_BY, META_CREATED_DATE, META_LAST_UPDATED_DATE
    )
    VALUES (
        src.template_name, src.template_desc, src.ISDISABLED, src.location_type, src.switch_brand, src.SITE_EQUIPMENT_TYPE, src.STARTDATE, src.STOPDATE, src.frequency_id, src.is_optional, src.meta_created_by, src.meta_last_updated_by, src.meta_created_date, src.meta_last_updated_date
    )`,
      PM_APPLICABLE_SWITCH_BRAND: `MERGE INTO opspm.PM_APPLICABLE_SWITCH_BRAND pasb
      USING (
          SELECT 
              b.task_id AS task_id,
              TRIM(REGEXP_SUBSTR(a.BRAND, '[^;]+', 1, LEVEL)) AS brand
          FROM 
              IOPADMIN.PM_LIST_DETAIL_UNIVERSE_TMP a
          JOIN 
              opspm.pm_task_list_item b ON a.taskname = b.task_name
          WHERE 
              a.BRAND IS NOT NULL AND a.BRAND <> ''
          CONNECT BY 
              PRIOR a.taskname = a.taskname 
              AND PRIOR DBMS_RANDOM.VALUE IS NOT NULL 
              AND LEVEL <= REGEXP_COUNT(a.BRAND, '[^;]+')
          ORDER BY 
              b.task_id, LEVEL
      ) src
      ON (pasb.task_id = src.task_id AND pasb.brand = src.brand)
      WHEN NOT MATCHED THEN
          INSERT (task_id, brand)
          VALUES (src.task_id, src.brand)`,
    
  PM_TEMPLATE_TASK: `MERGE INTO opspm.PM_TEMPLATE_TASK ptt
  USING (
      SELECT 
          e.task_id, 
          b.list_template_id, 
          c.ISOPTIONAL AS is_optional, 
          c.ISDISABLED AS is_disabled, 
          d.STATUS_ID AS status_id
      FROM 
          PM_ACTUALS_LIST_HEADER_TMP a 
      Left JOIN 
          opspm.pm_list_template b on a.LISTNAME=b.TEMPLATE_NAME
      left join 
          PM_ACTUALS_LIST_DETAILS_TMP c on a.META_UNIVERSALID=c.SOURCE_UNIVERSALID
      LEFT JOIN
          opspm.PM_STATUS d on c.STATUS=d.STATUS_ID
      left join 
          opspm.PM_TASK_LIST_ITEM e on c.TASKNAME=e.TASK_NAME
          
  ) src
  ON (ptt.TASK_ID = src.task_id AND ptt.LIST_TEMPLATE_ID = src.list_template_id)
  WHEN NOT MATCHED THEN
      INSERT (TASK_ID, LIST_TEMPLATE_ID, IS_OPTIONAL, IS_DISABLED, STATUS_ID)
      VALUES (src.task_id, src.list_template_id, src.is_optional, src.is_disabled, src.status_id)`,

      PM_APPLIES_TO_SWITCH:`
          MERGE INTO opspm.PM_APPLIES_TO_SWITCH pats
USING (
    SELECT
        c.task_id AS task_id,
        s.ops_data_switch_id AS ops_data_switch_id
    FROM
        IOPADMIN.PM_LIST_HEADER_TMP a
    LEFT JOIN
        PM_LIST_DETAILS_TMP b ON a.META_UNIVERSALID = b.SOURCE_UNIVERSALID
    LEFT JOIN
        opspm.PM_TASK_LIST_ITEM c ON b.TASKNAME = c.TASK_NAME
    LEFT JOIN
        OPS_DATA_SWITCH s ON a.AREA = s.MARKET
    WHERE
        c.task_id IS NOT NULL
        AND s.ops_data_switch_id IS NOT NULL  -- Ensures no null values are selected
) src
ON (pats.TASK_ID = src.task_id)
WHEN NOT MATCHED THEN
    INSERT (TASK_ID, OPS_DATA_SWITCH_ID)
    VALUES (src.task_id, src.ops_data_switch_id)`,
      

  PM_LOCATION_TEMPLATE: `MERGE INTO opspm.PM_LOCATION_TEMPLATE plt
USING (
    SELECT
        h.site_function AS LOCATION_TYPE,
        s.META_UNIVERSALID AS SITE_ID,
        a.LIST_TEMPLATE_ID AS LIST_TEMPLATE_ID,
        f.FREQUENCY_ID AS FREQUENCY_ID,
        st.STATUS_ID AS STATUS_ID,
        h.META_CREATEDBY AS META_CREATED_BY,
        h.META_LASTUPDATEBY AS META_LAST_UPDATED_BY,
        h.META_CREATEDDATE AS META_CREATED_DATE,
        h.META_LASTUPDATEDATE AS META_LAST_UPDATED_DATE,
        h.META_UNIVERSALID AS LIST_HEADER_META_UNIVERSAL_ID
    FROM
        iopadmin.PM_LIST_HEADER_TMP h
    LEFT OUTER JOIN
        OPSINV.SITE_DATA_NEW s ON h.SITE_NAME = s.SITE_NAME
    LEFT OUTER JOIN
        IOPADMIN.PM_LIST_DETAILS_TMP sta ON h.META_UNIVERSALID = sta.SOURCE_UNIVERSALID
    left outer join
        OPSPM.PM_STATUS st on sta.DEFAULTSTATUS=st.STATUS_ID
    LEFT OUTER JOIN
        opspm.PM_FREQUENCY f ON h.FREQUENCY = f.frequency_name
    LEFT OUTER JOIN
        opspm.PM_LIST_TEMPLATE a ON h.LISTNAME = a.TEMPLATE_NAME
) src
ON (plt.LIST_HEADER_META_UNIVERSAL_ID = src.LIST_HEADER_META_UNIVERSAL_ID)
WHEN NOT MATCHED THEN
    INSERT (
        LOCATION_TYPE,
        SITE_ID,
        LIST_TEMPLATE_ID,
        FREQUENCY_ID,
        STATUS_ID,
        META_CREATED_BY,
        META_LAST_UPDATED_BY,
        META_CREATED_DATE,
        META_LAST_UPDATED_DATE,
        LIST_HEADER_META_UNIVERSAL_ID
    )
    VALUES (
        src.LOCATION_TYPE,
        src.SITE_ID,
        src.LIST_TEMPLATE_ID,
        src.FREQUENCY_ID,
        src.STATUS_ID,
        src.META_CREATED_BY,
        src.META_LAST_UPDATED_BY,
        src.META_CREATED_DATE,
        src.META_LAST_UPDATED_DATE,
        src.LIST_HEADER_META_UNIVERSAL_ID
    )`,
  PM_LOCATION_TASK: `MERGE INTO opspm.PM_LOCATION_TASK_PART plt
USING (
    SELECT
        s.META_UNIVERSALID AS SITE_ID,
        o.OPS_DATA_SWITCH_ID AS OPS_DATA_SWITCH_ID,
        t.TASK_ID AS TASK_ID,
        lt.LIST_TEMPLATE_ID AS LIST_TEMPLATE_ID,
        d.STATUS AS STATUS_ID,
        h.STARTDATE AS START_TIME,
        h.STOPDATE AS STOP_TIME,
        h.META_LASTUPDATEBY AS META_LAST_UPDATED_BY,
        h.META_CREATEDDATE AS META_CREATED_DATE,
        h.META_LASTUPDATEDATE AS META_LAST_UPDATED_DATE,
        h.META_UNIVERSALID AS LOCATION_TASK_META_UNIVERSAL_ID,
        d.SPECIFICTASK_VALUE AS SPECIFIC_DATA_VALUE,
        h.META_CREATEDBY AS ASSIGNEE_ID,
        h.META_CREATEDBY AS TECHNICIAN_ID,
        h.META_CREATEDBY AS MANAGER_ID,
        h.META_CREATEDBY AS META_CREATED_BY
    FROM
        iopadmin.PM_ACTUALS_LIST_HEADER_TMP h
    LEFT OUTER JOIN
        OPSINV.SITE_DATA_NEW s ON h.SITE_NAME = s.SITE_NAME
    LEFT OUTER JOIN
        iopadmin.OPS_DATA_SWITCH o ON h.BRAND = o.BRAND
    LEFT OUTER JOIN
        iopadmin.PM_ACTUALS_LIST_DETAILS_TMP d ON h.META_UNIVERSALID = d.SOURCE_UNIVERSALID
    LEFT OUTER JOIN
        opspm.PM_TASK_LIST_ITEM t ON d.TASKNAME = t.TASK_NAME
    LEFT OUTER JOIN
        opspm.PM_LIST_TEMPLATE lt ON h.LISTNAME = lt.TEMPLATE_NAME
) src
ON (plt.LOCATION_TASK_META_UNIVERSAL_ID = src.LOCATION_TASK_META_UNIVERSAL_ID)
WHEN NOT MATCHED THEN
    INSERT (
        SITE_ID,
        OPS_DATA_SWITCH_ID,
        TASK_ID,
        LIST_TEMPLATE_ID,
        STATUS_ID,
        START_TIME,
        STOP_TIME,
        META_LAST_UPDATED_BY,
        META_CREATED_DATE,
        META_LAST_UPDATED_DATE,
        LOCATION_TASK_META_UNIVERSAL_ID,
        SPECIFIC_DATA_VALUE,
        ASSIGNEE_ID,
        TECHNICIAN_ID,
        MANAGER_ID,
        META_CREATED_BY
    )
    VALUES (
        src.SITE_ID,
        src.OPS_DATA_SWITCH_ID,
        src.TASK_ID,
        src.LIST_TEMPLATE_ID,
        src.STATUS_ID,
        src.START_TIME,
        src.STOP_TIME,
        src.META_LAST_UPDATED_BY,
        src.META_CREATED_DATE,
        src.META_LAST_UPDATED_DATE,
        src.LOCATION_TASK_META_UNIVERSAL_ID,
        src.SPECIFIC_DATA_VALUE,
        src.ASSIGNEE_ID,
        src.TECHNICIAN_ID,
        src.MANAGER_ID,
        src.META_CREATED_BY
    )`,

    // PM_LOCATION_TASK: `MERGE INTO opspm.PM_LOCATION_TASK plt
    // USING (
    //     SELECT
    //         s.META_UNIVERSALID AS SITE_ID,
    //         o.OPS_DATA_SWITCH_ID AS OPS_DATA_SWITCH_ID,
    //         t.TASK_ID AS TASK_ID,
    //         lt.LIST_TEMPLATE_ID AS LIST_TEMPLATE_ID,
    //         d.STATUS AS STATUS_ID,
    //         h.STARTDATE AS START_TIME,
    //         h.STOPDATE AS STOP_TIME,
    //         h.META_LASTUPDATEBY AS META_LAST_UPDATED_BY,
    //         h.META_CREATEDDATE AS META_CREATED_DATE,
    //         h.META_LASTUPDATEDATE AS META_LAST_UPDATED_DATE,
    //         h.META_UNIVERSALID AS LOCATION_TASK_META_UNIVERSAL_ID,
    //         d.SPECIFICTASK_VALUE AS SPECIFIC_DATA_VALUE,
    //         h.META_CREATEDBY AS ASSIGNEE_ID,
    //         h.META_CREATEDBY AS TECHNICIAN_ID,
    //         h.META_CREATEDBY AS MANAGER_ID,
    //         h.META_CREATEDBY AS META_CREATED_BY
    //     FROM
    //         iopadmin.PM_ACTUALS_LIST_HEADER_TMP h
    //     LEFT OUTER JOIN
    //         OPSINV.SITE_DATA_NEW s ON h.SITE_NAME = s.SITE_NAME
    //     LEFT OUTER JOIN
    //         iopadmin.OPS_DATA_SWITCH o ON h.BRAND = o.BRAND
    //     LEFT OUTER JOIN
    //         iopadmin.PM_ACTUALS_LIST_DETAILS_TMP d ON h.META_UNIVERSALID = d.SOURCE_UNIVERSALID
    //     LEFT OUTER JOIN
    //         opspm.PM_TASK_LIST_ITEM t ON d.TASKNAME = t.TASK_NAME
    //     LEFT OUTER JOIN
    //         opspm.PM_LIST_TEMPLATE lt ON h.LISTNAME = lt.TEMPLATE_NAME
    // ) src
    // ON (plt.LOCATION_TASK_META_UNIVERSAL_ID = src.LOCATION_TASK_META_UNIVERSAL_ID)
    // WHEN NOT MATCHED THEN
    //     INSERT (
    //         SITE_ID,
    //         OPS_DATA_SWITCH_ID,
    //         TASK_ID,
    //         LIST_TEMPLATE_ID,
    //         STATUS_ID,
    //         START_TIME,
    //         STOP_TIME,
    //         META_LAST_UPDATED_BY,
    //         META_CREATED_DATE,
    //         META_LAST_UPDATED_DATE,
    //         LOCATION_TASK_META_UNIVERSAL_ID,
    //         SPECIFIC_DATA_VALUE,
    //         ASSIGNEE_ID,
    //         TECHNICIAN_ID,
    //         MANAGER_ID,
    //         META_CREATED_BY
    //     )
    //     VALUES (
    //         src.SITE_ID,
    //         src.OPS_DATA_SWITCH_ID,
    //         src.TASK_ID,
    //         src.LIST_TEMPLATE_ID,
    //         src.STATUS_ID,
    //         src.START_TIME,
    //         src.STOP_TIME,
    //         src.META_LAST_UPDATED_BY,
    //         src.META_CREATED_DATE,
    //         src.META_LAST_UPDATED_DATE,
    //         src.LOCATION_TASK_META_UNIVERSAL_ID,
    //         src.SPECIFIC_DATA_VALUE,
    //         src.ASSIGNEE_ID,
    //         src.TECHNICIAN_ID,
    //         src.MANAGER_ID,
    //         src.META_CREATED_BY
    //     )`,

    PM_LOCATION_CONFIG: `MERGE INTO opspm.PM_LOCATION_CONFIG pats
USING (
    SELECT
      c.META_UNIVERSALID as Site_id,
        s.ops_data_switch_id AS ops_data_switch_id  
    FROM
        IOPADMIN.PM_LIST_HEADER_TMP a 
    LEFT JOIN
        OPS_DATA_SWITCH s ON a.AREA = s.MARKET
        
        Left Join
              OPSINV.SITE_DATA_NEW c on a.Site_name=c.Site_name
    WHERE 
        c.META_UNIVERSALID IS NOT NULL 
        AND s.ops_data_switch_id IS NOT NULL  
) src
ON (pats.Site_id = src.Site_id)
WHEN NOT MATCHED THEN
    INSERT (Site_id, OPS_DATA_SWITCH_ID)
    VALUES (src.Site_id, src.ops_data_switch_id)`,

    PM_APPLIES_TO_SITE:`
    MERGE INTO opspm.PM_APPLIES_TO_SITE pasb
USING (
    SELECT 
        c.task_id AS task_id,
        s.META_UNIVERSALID as Site_id
    FROM 
        IOPADMIN.PM_LIST_HEADER_TMP a
    LEFT JOIN 
        PM_LIST_DETAILS_TMP b ON a.META_UNIVERSALID = b.SOURCE_UNIVERSALID
    LEFT JOIN
        opspm.PM_TASK_LIST_ITEM c ON b.TASKNAME = c.TASK_NAME
    LEFT JOIN 
        OPSINV.SITE_DATA_NEW s ON a.Site_name = s.Site_name
) src
ON (pasb.task_id = src.task_id)
WHEN NOT MATCHED THEN
    INSERT (task_id, Site_id)
    VALUES (src.task_id, src.Site_id)
    WHERE src.task_id IS NOT NULL AND src.Site_id IS NOT NULL`
}