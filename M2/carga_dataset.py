# Carrega o dataset tratado na tabela leitura do banco brewsight.
# Antes de rodar: executar o schema.sql e instalar o pymysql (pip install pymysql)
# Como rodar: python3 carga_dataset.py
# No RDS: DB_HOST=endpoint DB_USER=admin DB_PASSWORD=senha python3 carga_dataset.py

import csv
import os
import pymysql

ARQUIVO = "06_qualidade_cerveja_pilsen_industrial_tratado.csv"

# sem as variáveis usa o MySQL local
conexao = pymysql.connect(host=os.getenv("DB_HOST", "127.0.0.1"), port=3306,
                          user=os.getenv("DB_USER", "root"),
                          password=os.getenv("DB_PASSWORD", ""), database="brewsight")
cursor = conexao.cursor()

# rodar de novo não duplica nem quebra: o docker compose executa a carga a cada subida
cursor.execute("SELECT COUNT(*) FROM leitura")
if cursor.fetchone()[0] > 0:
    print("Banco já carregado, nada a fazer")
    conexao.close()
    raise SystemExit

# pega o id de cada etapa, turno e status pelo nome, ex: {"Brassagem": 1, ...}
cursor.execute("SELECT nome, id_etapa FROM etapa_producao")
etapas = dict(cursor.fetchall())

cursor.execute("SELECT nome, id_turno FROM turno")
turnos = dict(cursor.fetchall())

cursor.execute("SELECT nome, id_status FROM status_lote")
status = dict(cursor.fetchall())

sql = """INSERT INTO leitura (id_leitura, data_hora, id_etapa, id_turno, id_status,
             temperatura_c, pressao_bar, densidade_g_ml, oxigenio_ppm, ph,
             tempo_processo_h, atenuacao_pct, conformidade_pct)
         VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"""

linhas = []
with open(ARQUIVO, encoding="utf-8") as f:
    for r in csv.DictReader(f):
        linhas.append((
            r["id_registro"], r["data_hora"],
            etapas[r["etapa_producao"]], turnos[r["turno"]], status[r["status_lote"]],
            r["temperatura_c"], r["pressao_bar"], r["densidade_g_ml"],
            r["oxigenio_ppm"], r["ph"], r["tempo_processo_h"],
            r["atenuacao_pct"], r["conformidade_pct"],
        ))

cursor.executemany(sql, linhas)
conexao.commit()
print(len(linhas), "leituras inseridas")

conexao.close()
