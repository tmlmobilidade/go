SELECT
    agency_id,
    ride_id,
    pattern_id,
    stop_id,
    stop_sequence,
    eta_at AS predicted_arrival,
    position_created_at AS gps_observed_at,
    refreshed_at AS prediction_refreshed_at
FROM eta.pred_trip_stop_etas FINAL
WHERE (agency_id, stop_id) IN (
    SELECT arrayJoin(arrayZip({agency_ids:Array(String)}, {stop_ids:Array(String)}))
)
  AND ride_id != ''
  AND pattern_id != ''
  AND stop_node_index > current_node_index
  AND eta_at > {now_ms:Int64}
  AND eta_at <= {latest_arrival_ms:Int64}
  AND position_created_at BETWEEN {oldest_gps_ms:Int64} AND {now_ms:Int64}
ORDER BY predicted_arrival, ride_id, stop_sequence
SETTINGS output_format_json_quote_64bit_integers = 0;
