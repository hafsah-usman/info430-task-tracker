SELECT
  TaskId AS id,
  Title AS title,
  Status AS status,
  DueDate AS dueDate,
  Notes AS notes
FROM dbo.Tasks
WHERE @status IS NULL OR Status = @status
ORDER BY
  CASE WHEN DueDate IS NULL THEN 1 ELSE 0 END,
  DueDate,
  TaskId;
