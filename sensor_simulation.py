import random
import time
from datetime import datetime

class Player:
    """
    Representa um único jogador com seus próprios dados de sensor e estado de atividade.
    """
    def __init__(self, player_id, name):
        """
        Inicializa um jogador com valores base.
        """
        self.player_id = player_id
        self.name = name
        self.heart_rate = random.randint(80, 100)  # Frequência cardíaca inicial de repouso
        self.velocity = 0.0  # Velocidade inicial
        self.activity_state = 'RESTING'  # Estado inicial

    def update_data(self):
        """
        Atualiza os dados do sensor com base em uma mudança de estado de atividade simulada.
        """
        # Define as probabilidades de transição para um novo estado
        # O jogador tem mais probabilidade de continuar no mesmo estado ou mudar para um estado adjacente.
        if self.activity_state == 'RESTING':
            self.activity_state = random.choices(['RESTING', 'JOGGING'], weights=[0.8, 0.2], k=1)[0]
        elif self.activity_state == 'JOGGING':
            self.activity_state = random.choices(['RESTING', 'JOGGING', 'SPRINTING'], weights=[0.2, 0.7, 0.1], k=1)[0]
        elif self.activity_state == 'SPRINTING':
            self.activity_state = random.choices(['JOGGING', 'SPRINTING'], weights=[0.6, 0.4], k=1)[0]

        # Atualiza os dados do sensor com base no estado de atividade atual
        if self.activity_state == 'RESTING':
            # Baixa frequência cardíaca, velocidade próxima de zero
            self.heart_rate = random.randint(80, 110) + random.uniform(-3, 3)
            self.velocity = random.uniform(0.0, 1.5)
        elif self.activity_state == 'JOGGING':
            # Frequência cardíaca e velocidade moderadas
            self.heart_rate = random.randint(110, 150) + random.uniform(-5, 5)
            self.velocity = random.uniform(1.5, 4.5)
        elif self.activity_state == 'SPRINTING':
            # Alta frequência cardíaca e velocidade
            self.heart_rate = random.randint(150, 190) + random.uniform(-5, 5)
            self.velocity = random.uniform(4.5, 9.0)
            
        # Garante que os valores permaneçam dentro de limites razoáveis
        self.heart_rate = max(60, min(200, self.heart_rate))
        self.velocity = max(0.0, self.velocity)

    def get_data_string(self):
        """
        Retorna uma string formatada com os dados atuais do sensor.
        """
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        return (
            f"[{timestamp}] - Player: {self.name} (ID: {self.player_id}) | "
            f"State: {self.activity_state.ljust(9)} | "
            f"Heart Rate: {int(self.heart_rate):3d} BPM | "
            f"Velocity: {self.velocity:.2f} m/s"
        )

def run_simulation(duration_seconds=60, interval_seconds=2):
    """
    Executa a simulação principal.
    
    :param duration_seconds: Duração total da simulação em segundos.
    :param interval_seconds: Intervalo entre as atualizações dos dados em segundos.
    """
    players = [
        Player(player_id=1, name="Jogador A"),
        Player(player_id=2, name="Jogador B"),
        Player(player_id=3, name="Jogador C"),
    ]

    print(f"--- Iniciando Simulação de Sensores de Jogadores por {duration_seconds} segundos ---")
    
    start_time = time.time()
    end_time = start_time + duration_seconds

    try:
        while time.time() < end_time:
            for player in players:
                player.update_data()
                print(player.get_data_string())
            
            print("-" * 80) # Separador para legibilidade
            time.sleep(interval_seconds)
    except KeyboardInterrupt:
        print("\n--- Simulação interrompida pelo usuário ---")
    finally:
        print("--- Fim da Simulação ---")

if __name__ == "__main__":
    # Executa a simulação por 20 segundos com atualizações a cada 2 segundos.
    run_simulation(duration_seconds=20, interval_seconds=2)
