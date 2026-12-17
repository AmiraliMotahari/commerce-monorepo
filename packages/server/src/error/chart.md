# Sequence Diagram

```mermaid
sequenceDiagram
    participant UI
    participant Action
    participant Service
    participant API as StudioArtix Client
    participant Core as Error Normalizer

    UI->>Action: Execute action
    Action->>Service: Execute service
    Service->>API: Send request
    API-->>Service: Response or exception

    alt Successful response
        Service-->>Action: Validated data
        Action-->>UI: Success result
    else Failed operation
        Service-->>Action: Throw unknown error
        Action->>Core: normalizeWithAdapters(error)
        Core->>Core: External / Zod / Axios / PostgreSQL
        Core-->>Action: AppError
        Action-->>UI: PublicAppError
    end

```
