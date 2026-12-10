-- Apply mv-sync-curr-vehicle-events.sql and mv-predict-trip-stop-etas.sql first.
-- Rebuild stop snapping so existing loop trips get distinct nodes per visit.
-- Run the ETA loader afterwards to repopulate waypoints and predictions.
TRUNCATE TABLE eta.curr_waypoints_snapped;
