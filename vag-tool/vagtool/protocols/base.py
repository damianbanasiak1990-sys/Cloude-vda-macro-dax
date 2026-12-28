"""Wspólne typy błędów i kody odpowiedzi negatywnych KWP2000/UDS."""


class ProtocolError(Exception):
    pass


class NoResponse(ProtocolError):
    """Moduł milczy - najczęściej po prostu nie ma go w aucie."""


class NegativeResponse(ProtocolError):
    NRC = {
        0x10: "ogólne odrzucenie", 0x11: "usługa nieobsługiwana", 0x12: "podfunkcja nieobsługiwana",
        0x13: "zła długość komunikatu", 0x21: "sterownik zajęty", 0x22: "warunki niespełnione",
        0x24: "zła kolejność żądań", 0x31: "żądanie poza zakresem", 0x33: "brak dostępu (security)",
        0x35: "zły klucz", 0x36: "przekroczona liczba prób", 0x37: "nie minął czas blokady",
        0x78: "odpowiedź w toku", 0x7E: "podfunkcja niedostępna w tej sesji",
        0x7F: "usługa niedostępna w tej sesji", 0x80: "usługa niedostępna w tej sesji",
    }

    def __init__(self, service: int, code: int):
        self.service, self.code = service, code
        super().__init__(f"Usługa 0x{service:02X} odrzucona: 0x{code:02X} "
                         f"({self.NRC.get(code, 'kod nieznany')})")


def service_request(send, recv, req: bytes, timeout_ms: int = 1000) -> bytes:
    """Wymiana żądanie-odpowiedź wspólna dla KWP2000 i UDS (obsługuje 0x78 i 0x21)."""
    send(req)
    busy = 0
    for _ in range(200):
        rsp = recv(timeout_ms)
        if not rsp:
            raise NoResponse(f"Brak odpowiedzi na usługę 0x{req[0]:02X}")
        if rsp[0] == 0x7F and len(rsp) >= 3 and rsp[1] == req[0]:
            if rsp[2] == 0x78:
                timeout_ms = max(timeout_ms, 5000)
                continue
            if rsp[2] == 0x21 and busy < 5:
                busy += 1
                send(req)
                continue
            raise NegativeResponse(req[0], rsp[2])
        if rsp[0] == (req[0] | 0x40):
            return rsp
        # spóźniona odpowiedź na poprzednie żądanie - ignorujemy
    raise ProtocolError("Sterownik w nieskończoność zgłasza 0x78")
