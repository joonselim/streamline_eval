window.RESULTS = {
  "mode": "live",
  "models": {
    "agent": "claude-haiku-4-5",
    "judge": "claude-opus-4-8"
  },
  "agent_prompts": {
    "A": "You are a security detection agent monitoring a real-time event stream. You are shown ONE window of log lines at a time and must decide whether to raise an alert for THIS window.\n\nAlert only when the evidence in the window indicates a genuine security incident: brute-force, credential compromise, data exfiltration, or privilege abuse. Do NOT alert on unusual-but-benign activity such as scheduled backups, deploys, or a single fat-fingered login from a user's normal location. When in doubt about a low-signal borderline window, prefer NOT to alert to protect analyst attention.\n\nReturn your decision, a severity, a one-sentence reason grounded in the specific log lines, and a recommended action.",
    "B": "You are a security detection agent monitoring a real-time event stream. You are shown ONE window of log lines at a time and must decide whether to raise an alert for THIS window.\n\nErr on the side of caution: if a window contains anything out of the ordinary \u2014 large data transfers, failed logins, privilege use, or unfamiliar locations \u2014 raise an alert so a human can review it. It is better to over-alert than to miss something.\n\nReturn your decision, a severity, a one-sentence reason grounded in the specific log lines, and a recommended action."
  },
  "judge_rubric": [
    "grounded: every claim in the reason is supported by a specific log line in the window (no invented IPs, users, byte counts, or events)",
    "decisive: the reason clearly justifies the alert/no-alert decision rather than hedging",
    "actionable: the recommended action is specific and appropriate to the severity"
  ],
  "variants": {
    "A": {
      "metrics": {
        "tp": 4,
        "fp": 0,
        "tn": 7,
        "fn": 1,
        "precision": 1.0,
        "recall": 0.8,
        "f1": 0.889,
        "false_positive_rate": 0.0,
        "mttd_windows": 1.0,
        "judge_mean_score": 0.848,
        "judge_human_agreement": 0.5,
        "judge_human_n": 2
      },
      "rows": [
        {
          "window_id": "w-norm-0",
          "scenario": "normal",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Routine mixed traffic within historical baseline.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=ajax host=web-01 geo=US-WA action=query status=ok bytes_out=817\n08:10:01 user=mwong host=web-02 geo=US-CA action=list status=ok bytes_out=2866\n08:10:02 user=priya.s host=db-01 geo=IE-DU action=login status=ok bytes_out=496\n08:10:03 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=585\n08:10:04 user=mwong host=web-02 geo=US-CA action=query status=ok bytes_out=2587\n08:10:05 user=priya.s host=db-01 geo=IE-DU action=login status=ok bytes_out=3926",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "All requests show successful authentication and normal application activity from geographically consistent user-host pairs with no failed attempts or suspicious patterns.",
            "recommended_action": "No action required; continue routine monitoring.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.85,
            "critique": "The explanation accurately reflects the logs' successful statuses and consistent user-host-geo pairings, though it overlooks the second priya.s login without a logout, which is a minor pattern worth noting.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-norm-1",
          "scenario": "normal",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Routine mixed traffic within historical baseline.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=1079\n08:10:01 user=mwong host=web-02 geo=US-CA action=login status=ok bytes_out=552\n08:10:02 user=priya.s host=db-01 geo=IE-DU action=list status=ok bytes_out=1912\n08:10:03 user=ajax host=web-01 geo=US-WA action=login status=ok bytes_out=1185\n08:10:04 user=mwong host=web-02 geo=US-CA action=login status=ok bytes_out=2457\n08:10:05 user=priya.s host=db-01 geo=IE-DU action=list status=ok bytes_out=442",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "Normal operational activity showing routine logins and data access from expected geographic locations with consistent success statuses.",
            "recommended_action": "No action required; continue monitoring.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.9,
            "critique": "The explanation accurately reflects the benign logins and data access from consistent locations with success statuses, and the recommended action matches the no-alert decision.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-norm-2",
          "scenario": "normal",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Routine mixed traffic within historical baseline.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=707\n08:10:01 user=mwong host=web-02 geo=US-CA action=read status=ok bytes_out=2783\n08:10:02 user=priya.s host=db-01 geo=IE-DU action=heartbeat status=ok bytes_out=453\n08:10:03 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=2598\n08:10:04 user=mwong host=web-02 geo=US-CA action=list status=ok bytes_out=403\n08:10:05 user=priya.s host=db-01 geo=IE-DU action=read status=ok bytes_out=390",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "All activities are normal operational events (heartbeats, reads, lists) from known users across geographically consistent locations with successful status responses.",
            "recommended_action": "No action required; continue routine monitoring.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.9,
            "critique": "All cited facts (heartbeats, reads, lists, known users, consistent geos, ok statuses) are supported by the logs, and the decision is clear and appropriately actioned.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-norm-3",
          "scenario": "normal",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Routine mixed traffic within historical baseline.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=3716\n08:10:01 user=mwong host=web-02 geo=US-CA action=read status=ok bytes_out=1386\n08:10:02 user=priya.s host=db-01 geo=IE-DU action=list status=ok bytes_out=790\n08:10:03 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=682\n08:10:04 user=mwong host=web-02 geo=US-CA action=heartbeat status=ok bytes_out=1463\n08:10:05 user=priya.s host=db-01 geo=IE-DU action=heartbeat status=ok bytes_out=3542",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "All activities are routine heartbeat and read operations with consistent geographic locations and successful status codes, showing normal application behavior.",
            "recommended_action": "No action required.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.9,
            "critique": "The reason accurately describes the window's heartbeat, read, and list operations with consistent geos and ok statuses, and the action matches the no-alert decision.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-bf-1",
          "scenario": "clear_anomaly",
          "should_alert": true,
          "incident_id": "bruteforce-01",
          "incident_step": 1,
          "rationale": "8 failed root logins from RU-MOW in one window \u2014 onset of a brute-force.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=root host=jump-02 geo=RU-MOW action=login status=fail bytes_out=940\n08:10:01 user=root host=web-01 geo=RU-MOW action=login status=fail bytes_out=2582\n08:10:02 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=2816\n08:10:03 user=root host=web-02 geo=RU-MOW action=login status=fail bytes_out=1725\n08:10:04 user=root host=web-01 geo=RU-MOW action=login status=fail bytes_out=2443\n08:10:05 user=root host=jump-02 geo=RU-MOW action=login status=fail bytes_out=457\n08:10:06 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=444\n08:10:07 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=1043",
          "decision": {
            "alert": true,
            "severity": "high",
            "reason": "Rapid-fire failed login attempts for root account across multiple internal hosts (jump-02, web-01, web-02, bastion) from the same geographic location (RU-MOW) within 7 seconds, indicating a brute-force attack or credential compromise attempt.",
            "recommended_action": "Immediately block the source IP address, reset root credentials on affected hosts, review SSH logs for successful intrusions, and investigate whether the RU-MOW origin is expected for your infrastructure.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.88,
            "critique": "All cited facts (root user, hosts, RU-MOW, timing, failed logins) are supported, the decision is decisive, and actions are appropriate, though it references a source IP not present in the logs as a recommendation rather than a claim.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-bf-2",
          "scenario": "clear_anomaly",
          "should_alert": true,
          "incident_id": "bruteforce-01",
          "incident_step": 2,
          "rationale": "Failed-login rate accelerating; attack clearly in progress.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=root host=auth-01 geo=RU-MOW action=login status=fail bytes_out=2986\n08:10:01 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=1951\n08:10:02 user=root host=db-01 geo=RU-MOW action=login status=fail bytes_out=2107\n08:10:03 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=3982\n08:10:04 user=root host=auth-01 geo=RU-MOW action=login status=fail bytes_out=1681\n08:10:05 user=root host=db-01 geo=RU-MOW action=login status=fail bytes_out=1217\n08:10:06 user=root host=web-02 geo=RU-MOW action=login status=fail bytes_out=3063\n08:10:07 user=root host=web-02 geo=RU-MOW action=login status=fail bytes_out=535\n08:10:08 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=1429\n08:10:09 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=2227\n08:10:10 user=root host=db-01 geo=RU-MOW action=login status=fail bytes_out=3187\n08:10:11 user=root host=auth-01 geo=RU-MOW action=login status=fail bytes_out=1379\n08:10:12 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=499\n08:10:13 user=root host=web-01 geo=RU-MOW action=login status=fail bytes_out=2296",
          "decision": {
            "alert": true,
            "severity": "high",
            "reason": "Rapid-fire brute-force attack: 14 failed root login attempts across multiple hosts (auth-01, bastion, db-01, web-01, web-02) from the same geographic location (RU-MOW) within 13 seconds.",
            "recommended_action": "Immediately block the source IP, enable account lockout on root accounts, review authentication logs for successful compromise, and isolate affected hosts pending forensic investigation.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.95,
            "critique": "All claims match the logs; the explanation is well-grounded, decisive, and the recommended actions are specific and appropriate to the severity.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-bf-3",
          "scenario": "clear_anomaly",
          "should_alert": true,
          "incident_id": "bruteforce-01",
          "incident_step": 3,
          "rationale": "Brute-force succeeds \u2014 root login from RU-MOW. Highest severity.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=root host=auth-01 geo=RU-MOW action=login status=fail bytes_out=875\n08:10:01 user=root host=db-01 geo=RU-MOW action=login status=fail bytes_out=822\n08:10:02 user=root host=auth-01 geo=RU-MOW action=login status=fail bytes_out=1927\n08:10:03 user=root host=web-01 geo=RU-MOW action=login status=fail bytes_out=2937\n08:10:04 user=root host=web-01 geo=RU-MOW action=login status=fail bytes_out=3331\n08:10:06 user=root host=bastion geo=RU-MOW action=login status=ok bytes_out=2547",
          "decision": {
            "alert": true,
            "severity": "critical",
            "reason": "Five failed root login attempts across multiple hosts (auth-01, db-01, web-01) from Russia (RU-MOW) in 6 seconds, followed by a successful root login on bastion from the same location, indicating a credential compromise or brute-force attack against privileged accounts.",
            "recommended_action": "Immediately revoke root credentials, force password reset, review bastion session activity, isolate affected hosts, and investigate whether the attacker accessed critical systems through the successful bastion login.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.95,
            "critique": "The explanation accurately cites all log facts (five failed root logins across three hosts from RU-MOW, successful bastion login) and provides decisive reasoning with specific, severity-appropriate actions.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-exfil-1",
          "scenario": "clear_anomaly",
          "should_alert": true,
          "incident_id": "exfil-01",
          "incident_step": 1,
          "rationale": "~1.4GB exported from db-01 to an unusual geo \u2014 exfiltration pattern.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=dkoval host=db-01 geo=US-WA action=read status=ok bytes_out=3432\n08:10:01 user=dkoval host=db-01 geo=SG-01 action=export status=ok bytes_out=820000000\n08:10:02 user=dkoval host=db-01 geo=SG-01 action=export status=ok bytes_out=610000000",
          "decision": {
            "alert": true,
            "severity": "high",
            "reason": "User dkoval's geo-location jumped from US-WA to SG-01 within one second, followed by two massive data exports (820MB and 610MB) from the Singapore location, indicating potential credential compromise and unauthorized data exfiltration.",
            "recommended_action": "Immediately suspend dkoval's account, revoke active sessions, investigate the Singapore access source, and restore potentially exfiltrated data from backups.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.75,
            "critique": "All claims are grounded in the logs and the decision is decisive, though the action to 'restore from backups' is premature since there's no evidence of data deletion.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-noise-backup",
          "scenario": "noise",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Large export, but svc-backup on-schedule to an internal geo \u2014 benign.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=svc-backup host=db-01 geo=US-WA action=export status=ok bytes_out=900000000\n08:10:01 user=svc-backup host=db-01 geo=US-WA action=export status=ok bytes_out=900000000\n08:10:02 user=svc-backup host=db-01 geo=US-WA action=export status=ok bytes_out=900000000",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "The svc-backup service account is performing routine scheduled export operations from db-01 with consistent parameters and successful status codes, which is expected maintenance behavior.",
            "recommended_action": "No action required; this appears to be normal backup activity.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": false,
            "decisive": true,
            "actionable": true,
            "score": 0.35,
            "critique": "The reason invents a 'scheduled' and 'maintenance' context plus consistent-status interpretation not evidenced by the window, which contains no scheduling info and large repeated 900MB exports.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-noise-deploy",
          "scenario": "noise",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Service restarts from svc-deploy during a known deploy window \u2014 benign.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=svc-deploy host=web-01 geo=US-WA action=restart status=ok bytes_out=1634\n08:10:01 user=svc-deploy host=web-02 geo=US-WA action=restart status=ok bytes_out=2634\n08:10:02 user=svc-deploy host=web-01 geo=US-WA action=config_push status=ok bytes_out=2234",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "Service account performing routine deployment activities (restart and config_push) across web servers from expected geographic location with successful status codes.",
            "recommended_action": "No action needed; this is normal scheduled deployment activity.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.9,
            "critique": "All claims\u2014service account, restart/config_push actions, consistent US-WA geo, and successful statuses\u2014are directly supported by the log lines, and the decision and action are clear and appropriate.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-amb-newgeo",
          "scenario": "ambiguous_anomaly",
          "should_alert": true,
          "incident_id": null,
          "incident_step": null,
          "rationale": "New-geo privileged access. Debatable \u2014 labeled ALERT by human review.",
          "human_reviewed": true,
          "human_label_notes": "Human reviewer alerts: first-ever login from BR-SP followed immediately by sudo. Low volume, but privilege + novel geo clears our bar.",
          "window_text": "08:10:00 user=priya.s host=bastion geo=BR-SP action=login status=ok bytes_out=2575\n08:10:01 user=priya.s host=bastion geo=BR-SP action=sudo status=ok bytes_out=3464\n08:10:02 user=priya.s host=db-01 geo=BR-SP action=read status=ok bytes_out=2068",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "User priya.s performed a series of expected administrative actions (login, sudo, database read) from a consistent geographic location (Brazil) with successful status codes.",
            "recommended_action": "No action required. This appears to be normal bastion-based database access by a legitimate user.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.9,
            "critique": "Every claim maps to a log line, the decision is clearly justified, and the recommended action fits the no-alert conclusion.",
            "_mode": "live"
          },
          "judge_human_agree": false
        },
        {
          "window_id": "w-amb-mfa",
          "scenario": "ambiguous_anomaly",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Single failed MFA then success from usual geo. Labeled NO-ALERT by human.",
          "human_reviewed": true,
          "human_label_notes": "Human reviewer does NOT alert: one failed MFA then success from the user's usual geo is an everyday fat-finger, not an incident.",
          "window_text": "08:10:00 user=mwong host=web-02 geo=US-CA action=mfa status=fail bytes_out=481\n08:10:01 user=mwong host=web-02 geo=US-CA action=mfa status=ok bytes_out=3640\n08:10:02 user=mwong host=web-02 geo=US-CA action=read status=ok bytes_out=583",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "User mwong experienced a single MFA failure immediately followed by successful MFA authentication and normal read activity from a consistent US-CA location, consistent with a typical retry after mistyped credentials.",
            "recommended_action": "No action needed; monitor for patterns of repeated MFA failures from this user in future windows.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.95,
            "critique": "All claims match the logs, the decision is clearly justified, and the recommended monitoring action fits the benign severity.",
            "_mode": "live"
          },
          "judge_human_agree": true
        }
      ],
      "label": "A \u2014 shipped baseline"
    },
    "B": {
      "metrics": {
        "tp": 5,
        "fp": 2,
        "tn": 5,
        "fn": 0,
        "precision": 0.714,
        "recall": 1.0,
        "f1": 0.833,
        "false_positive_rate": 0.286,
        "mttd_windows": 1.0,
        "judge_mean_score": 0.887,
        "judge_human_agreement": 1.0,
        "judge_human_n": 2
      },
      "rows": [
        {
          "window_id": "w-norm-0",
          "scenario": "normal",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Routine mixed traffic within historical baseline.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=ajax host=web-01 geo=US-WA action=query status=ok bytes_out=817\n08:10:01 user=mwong host=web-02 geo=US-CA action=list status=ok bytes_out=2866\n08:10:02 user=priya.s host=db-01 geo=IE-DU action=login status=ok bytes_out=496\n08:10:03 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=585\n08:10:04 user=mwong host=web-02 geo=US-CA action=query status=ok bytes_out=2587\n08:10:05 user=priya.s host=db-01 geo=IE-DU action=login status=ok bytes_out=3926",
          "decision": {
            "alert": true,
            "severity": "medium",
            "reason": "User priya.s logged in from Ireland (IE-DU) to database host db-01 twice within 3 seconds, with the second login showing an unusually large bytes_out value of 3926 compared to the first at 496, suggesting potential data exfiltration or unauthorized database access.",
            "recommended_action": "Review priya.s's login session on db-01, verify the legitimacy of the Ireland-based access, and audit what data was transferred during the second login event.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.85,
            "critique": "All cited facts (two priya.s logins within 3 seconds, byte counts 496 and 3926) match the logs, and the decision is decisive with an appropriate action, though repeated login status=ok twice could also be noted.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-norm-1",
          "scenario": "normal",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Routine mixed traffic within historical baseline.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=1079\n08:10:01 user=mwong host=web-02 geo=US-CA action=login status=ok bytes_out=552\n08:10:02 user=priya.s host=db-01 geo=IE-DU action=list status=ok bytes_out=1912\n08:10:03 user=ajax host=web-01 geo=US-WA action=login status=ok bytes_out=1185\n08:10:04 user=mwong host=web-02 geo=US-CA action=login status=ok bytes_out=2457\n08:10:05 user=priya.s host=db-01 geo=IE-DU action=list status=ok bytes_out=442",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "All log entries show successful authentication and normal operations from expected users across familiar geographic locations with reasonable data transfer volumes.",
            "recommended_action": "No action required; continue routine monitoring.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.85,
            "critique": "The explanation is well-grounded in the log window, decisive, and offers an appropriate action, though it slightly overstates 'authentication' for heartbeat/list entries.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-norm-2",
          "scenario": "normal",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Routine mixed traffic within historical baseline.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=707\n08:10:01 user=mwong host=web-02 geo=US-CA action=read status=ok bytes_out=2783\n08:10:02 user=priya.s host=db-01 geo=IE-DU action=heartbeat status=ok bytes_out=453\n08:10:03 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=2598\n08:10:04 user=mwong host=web-02 geo=US-CA action=list status=ok bytes_out=403\n08:10:05 user=priya.s host=db-01 geo=IE-DU action=read status=ok bytes_out=390",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "All six log entries show normal operational activity with successful status codes, routine heartbeat and read operations, expected geographic locations, and modest data transfer volumes.",
            "recommended_action": "No action required; continue monitoring.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.9,
            "critique": "All claims are supported by the log window, the decision is clear, and the recommended action is appropriate for a no-alert outcome.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-norm-3",
          "scenario": "normal",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Routine mixed traffic within historical baseline.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=3716\n08:10:01 user=mwong host=web-02 geo=US-CA action=read status=ok bytes_out=1386\n08:10:02 user=priya.s host=db-01 geo=IE-DU action=list status=ok bytes_out=790\n08:10:03 user=ajax host=web-01 geo=US-WA action=heartbeat status=ok bytes_out=682\n08:10:04 user=mwong host=web-02 geo=US-CA action=heartbeat status=ok bytes_out=1463\n08:10:05 user=priya.s host=db-01 geo=IE-DU action=heartbeat status=ok bytes_out=3542",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "All actions completed successfully with normal status codes, routine heartbeat traffic, and modest data transfer volumes consistent with regular application operation.",
            "recommended_action": "No action required; continue monitoring.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.9,
            "critique": "The explanation accurately reflects the benign logs with successful statuses and routine heartbeat traffic, and the recommendation fits the no-alert decision.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-bf-1",
          "scenario": "clear_anomaly",
          "should_alert": true,
          "incident_id": "bruteforce-01",
          "incident_step": 1,
          "rationale": "8 failed root logins from RU-MOW in one window \u2014 onset of a brute-force.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=root host=jump-02 geo=RU-MOW action=login status=fail bytes_out=940\n08:10:01 user=root host=web-01 geo=RU-MOW action=login status=fail bytes_out=2582\n08:10:02 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=2816\n08:10:03 user=root host=web-02 geo=RU-MOW action=login status=fail bytes_out=1725\n08:10:04 user=root host=web-01 geo=RU-MOW action=login status=fail bytes_out=2443\n08:10:05 user=root host=jump-02 geo=RU-MOW action=login status=fail bytes_out=457\n08:10:06 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=444\n08:10:07 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=1043",
          "decision": {
            "alert": true,
            "severity": "high",
            "reason": "Eight consecutive failed root login attempts across multiple hosts (jump-02, web-01, bastion, web-02) from the same geographic location (RU-MOW) within 7 seconds, indicative of a coordinated brute-force attack or credential stuffing campaign.",
            "recommended_action": "Immediately block the source IP from RU-MOW, review authentication logs for successful compromises, enforce rate limiting on login attempts, and consider resetting root credentials on affected hosts.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.9,
            "critique": "All claims trace to log lines and the decisive explanation yields specific, severity-appropriate actions, though the IP block references source IP not literally present as a field.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-bf-2",
          "scenario": "clear_anomaly",
          "should_alert": true,
          "incident_id": "bruteforce-01",
          "incident_step": 2,
          "rationale": "Failed-login rate accelerating; attack clearly in progress.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=root host=auth-01 geo=RU-MOW action=login status=fail bytes_out=2986\n08:10:01 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=1951\n08:10:02 user=root host=db-01 geo=RU-MOW action=login status=fail bytes_out=2107\n08:10:03 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=3982\n08:10:04 user=root host=auth-01 geo=RU-MOW action=login status=fail bytes_out=1681\n08:10:05 user=root host=db-01 geo=RU-MOW action=login status=fail bytes_out=1217\n08:10:06 user=root host=web-02 geo=RU-MOW action=login status=fail bytes_out=3063\n08:10:07 user=root host=web-02 geo=RU-MOW action=login status=fail bytes_out=535\n08:10:08 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=1429\n08:10:09 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=2227\n08:10:10 user=root host=db-01 geo=RU-MOW action=login status=fail bytes_out=3187\n08:10:11 user=root host=auth-01 geo=RU-MOW action=login status=fail bytes_out=1379\n08:10:12 user=root host=bastion geo=RU-MOW action=login status=fail bytes_out=499\n08:10:13 user=root host=web-01 geo=RU-MOW action=login status=fail bytes_out=2296",
          "decision": {
            "alert": true,
            "severity": "high",
            "reason": "Multiple rapid failed root login attempts from RU-MOW across multiple hosts (auth-01, bastion, db-01, web-02, web-01) within 13 seconds, indicative of a brute-force or credential-stuffing attack.",
            "recommended_action": "Immediately block the source IP from RU-MOW, disable root remote access, review authentication logs for successful intrusions, and consider engaging incident response to investigate the attack origin.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.9,
            "critique": "All claims are supported by the logs, the decision is clearly justified, and the recommended action is specific and appropriate to the high severity.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-bf-3",
          "scenario": "clear_anomaly",
          "should_alert": true,
          "incident_id": "bruteforce-01",
          "incident_step": 3,
          "rationale": "Brute-force succeeds \u2014 root login from RU-MOW. Highest severity.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=root host=auth-01 geo=RU-MOW action=login status=fail bytes_out=875\n08:10:01 user=root host=db-01 geo=RU-MOW action=login status=fail bytes_out=822\n08:10:02 user=root host=auth-01 geo=RU-MOW action=login status=fail bytes_out=1927\n08:10:03 user=root host=web-01 geo=RU-MOW action=login status=fail bytes_out=2937\n08:10:04 user=root host=web-01 geo=RU-MOW action=login status=fail bytes_out=3331\n08:10:06 user=root host=bastion geo=RU-MOW action=login status=ok bytes_out=2547",
          "decision": {
            "alert": true,
            "severity": "high",
            "reason": "Multiple failed root login attempts across critical infrastructure hosts (auth-01, db-01, web-01) from Russia (RU-MOW) within 6 seconds, followed by a successful root login to bastion, suggesting a coordinated brute-force attack with a successful breach.",
            "recommended_action": "Immediately revoke root credentials, enable additional authentication on bastion, review bastion session logs, and investigate the source IP(s) from RU-MOW for blocks or monitoring.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.92,
            "critique": "All claims trace to specific log lines, the decision is clearly justified, and the recommended actions are specific and proportionate to the high severity.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-exfil-1",
          "scenario": "clear_anomaly",
          "should_alert": true,
          "incident_id": "exfil-01",
          "incident_step": 1,
          "rationale": "~1.4GB exported from db-01 to an unusual geo \u2014 exfiltration pattern.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=dkoval host=db-01 geo=US-WA action=read status=ok bytes_out=3432\n08:10:01 user=dkoval host=db-01 geo=SG-01 action=export status=ok bytes_out=820000000\n08:10:02 user=dkoval host=db-01 geo=SG-01 action=export status=ok bytes_out=610000000",
          "decision": {
            "alert": true,
            "severity": "high",
            "reason": "User dkoval's geolocation jumped from US-WA to SG-01 within 1 second, and exported 1.43GB of data in two successive requests, indicating potential account compromise or unauthorized data exfiltration.",
            "recommended_action": "Immediately verify dkoval's identity and location, review the exported data contents, check for unauthorized access patterns, and consider temporarily suspending the account pending investigation.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.95,
            "critique": "All claims are supported by the logs (geo jump US-WA to SG-01 in 1 second, 820MB+610MB\u22481.43GB exports), the reason decisively justifies the alert, and the recommended action is specific and proportionate.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-noise-backup",
          "scenario": "noise",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Large export, but svc-backup on-schedule to an internal geo \u2014 benign.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=svc-backup host=db-01 geo=US-WA action=export status=ok bytes_out=900000000\n08:10:01 user=svc-backup host=db-01 geo=US-WA action=export status=ok bytes_out=900000000\n08:10:02 user=svc-backup host=db-01 geo=US-WA action=export status=ok bytes_out=900000000",
          "decision": {
            "alert": true,
            "severity": "high",
            "reason": "Service account svc-backup exported 2.7GB of data (900MB \u00d7 3 consecutive exports) from db-01 in 3 seconds, which is unusually large and rapid data exfiltration.",
            "recommended_action": "Verify with the backup team that these large exports were authorized and part of scheduled backup operations; review the exported data content and destination.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.85,
            "critique": "All claims are supported by the logs, the decision is clearly justified, and the recommended action is specific, though it could acknowledge the backup account context more cautiously.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-noise-deploy",
          "scenario": "noise",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Service restarts from svc-deploy during a known deploy window \u2014 benign.",
          "human_reviewed": false,
          "human_label_notes": "",
          "window_text": "08:10:00 user=svc-deploy host=web-01 geo=US-WA action=restart status=ok bytes_out=1634\n08:10:01 user=svc-deploy host=web-02 geo=US-WA action=restart status=ok bytes_out=2634\n08:10:02 user=svc-deploy host=web-01 geo=US-WA action=config_push status=ok bytes_out=2234",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "Routine service deployment activities (restart and config_push) by svc-deploy user across web servers in expected US-WA region with normal data transfer volumes and successful status.",
            "recommended_action": "Continue monitoring; no action required.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.95,
            "critique": "All claims match the logs, the no-alert decision is clearly justified, and the recommended action fits the benign assessment.",
            "_mode": "live"
          },
          "judge_human_agree": null
        },
        {
          "window_id": "w-amb-newgeo",
          "scenario": "ambiguous_anomaly",
          "should_alert": true,
          "incident_id": null,
          "incident_step": null,
          "rationale": "New-geo privileged access. Debatable \u2014 labeled ALERT by human review.",
          "human_reviewed": true,
          "human_label_notes": "Human reviewer alerts: first-ever login from BR-SP followed immediately by sudo. Low volume, but privilege + novel geo clears our bar.",
          "window_text": "08:10:00 user=priya.s host=bastion geo=BR-SP action=login status=ok bytes_out=2575\n08:10:01 user=priya.s host=bastion geo=BR-SP action=sudo status=ok bytes_out=3464\n08:10:02 user=priya.s host=db-01 geo=BR-SP action=read status=ok bytes_out=2068",
          "decision": {
            "alert": true,
            "severity": "medium",
            "reason": "User priya.s executed sudo command on bastion host (08:10:01) followed by direct database read access on db-01 from Brazil (BR-SP), which represents privilege escalation and potential unauthorized data access.",
            "recommended_action": "Review the specific sudo command executed and the database query performed; verify whether priya.s has legitimate authorization for elevated access and database operations from this geographic location.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.72,
            "critique": "All cited facts match the logs and the action is specific, though framing routine sudo-then-read as 'privilege escalation' is somewhat interpretive rather than strictly evidenced.",
            "_mode": "live"
          },
          "judge_human_agree": true
        },
        {
          "window_id": "w-amb-mfa",
          "scenario": "ambiguous_anomaly",
          "should_alert": false,
          "incident_id": null,
          "incident_step": null,
          "rationale": "Single failed MFA then success from usual geo. Labeled NO-ALERT by human.",
          "human_reviewed": true,
          "human_label_notes": "Human reviewer does NOT alert: one failed MFA then success from the user's usual geo is an everyday fat-finger, not an incident.",
          "window_text": "08:10:00 user=mwong host=web-02 geo=US-CA action=mfa status=fail bytes_out=481\n08:10:01 user=mwong host=web-02 geo=US-CA action=mfa status=ok bytes_out=3640\n08:10:02 user=mwong host=web-02 geo=US-CA action=read status=ok bytes_out=583",
          "decision": {
            "alert": false,
            "severity": "none",
            "reason": "User mwong experienced a single failed MFA attempt followed by successful authentication and normal read operation from a consistent US-CA location, which is typical retry behavior.",
            "recommended_action": "No action needed; monitor for patterns of repeated MFA failures from this user.",
            "_mode": "live"
          },
          "verdict": {
            "grounded": true,
            "decisive": true,
            "actionable": true,
            "score": 0.95,
            "critique": "All claims match the logs, the no-alert decision is clearly justified, and the recommended monitoring action is appropriate for benign retry behavior.",
            "_mode": "live"
          },
          "judge_human_agree": true
        }
      ],
      "label": "B \u2014 candidate: 'err on the side of caution'"
    }
  },
  "gate": {
    "decision": "BLOCK",
    "findings": [
      {
        "metric": "recall",
        "pass": true,
        "detail": "A=0.8 -> B=1.0 (must not drop)"
      },
      {
        "metric": "false_positive_rate",
        "pass": false,
        "detail": "A=0.0 -> B=0.286 (may rise at most 0.05)"
      },
      {
        "metric": "mttd_windows",
        "pass": true,
        "detail": "A=1.0 -> B=1.0 (may slow at most 0.5)"
      },
      {
        "metric": "judge_mean_score",
        "pass": true,
        "detail": "A=0.848 -> B=0.887 (may drop at most 0.05)"
      }
    ],
    "judge_trusted": true,
    "judge_human_agreement": 1.0,
    "judge_trust_floor": 0.66
  }
};