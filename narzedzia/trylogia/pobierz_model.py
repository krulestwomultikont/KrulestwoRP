# Jednorazowe pobranie modelu Chatterbox (około 3,2 GB) z oficjalnego repozytorium ResembleAI. Same pliki danych, bez kodu.
import os, sys
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'chatterbox', 'model'); os.environ.update(HF_HOME=M, HF_HUB_DISABLE_TELEMETRY='1', HF_HUB_DISABLE_SYMLINKS_WARNING='1', HF_HUB_DISABLE_IMPLICIT_TOKEN='1')
from huggingface_hub import snapshot_download
k = snapshot_download('ResembleAI/chatterbox', token=False, allow_patterns=['ve.safetensors', 't3_mtl23ls_v3.safetensors', 's3gen.safetensors', 'grapheme_mtl_merged_expanded_v1.json', 'conds.pt', 'Cangjie5_TC.json'])
open(os.path.join(M, 'gotowy'), 'w', encoding='utf-8').write(os.path.relpath(k, M)); print('Model gotowy.')
