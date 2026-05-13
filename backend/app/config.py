from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    chain_name: str = "veriroot"
    issuer_name: str = "Veriroot Root Authority"
    issuer_seed: str = (
        "1f3a4b5c6d7e8f90112233445566778899aabbccddeeff00"
        "112233445566778899"
    )
    genesis_note: str = "Veriroot genesis"
    db_path: str = "/data/veriroot.db"
    allowed_origins: str = "http://localhost:3000"
    block_interval_sec: int = 8

    @property
    def origins_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
