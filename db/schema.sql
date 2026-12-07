IF OBJECT_ID(N'dbo.Tasks', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.Tasks (
    TaskId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Tasks PRIMARY KEY,
    Title NVARCHAR(200) NOT NULL,
    Status NVARCHAR(30) NOT NULL CONSTRAINT DF_Tasks_Status DEFAULT (N'Not started'),
    DueDate DATE NULL,
    Notes NVARCHAR(1000) NULL,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Tasks_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT CK_Tasks_Status CHECK (Status IN (N'Not started', N'In progress', N'Blocked', N'Complete'))
  );
END;
