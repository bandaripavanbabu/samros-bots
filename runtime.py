"""Optional local Hermes backend with no inherited cloud credentials or tool permissions."""
import os,json,subprocess,tempfile
from pathlib import Path

PAYLOAD=Path(os.environ.get('SAMROS_HERMES','/Applications/Hermes Agent.app/Contents/Resources/agent-payload'))
PYTHON=PAYLOAD/'venv/bin/python'
def installed() -> bool:
    return PYTHON.exists() and (PAYLOAD/'hermes-agent/run_agent.py').exists()

def draft(payload: dict) -> str:
    with tempfile.TemporaryDirectory() as d:
        env={'PATH':'/usr/bin:/bin:/opt/homebrew/bin','HOME':d,'HERMES_HOME':d+'/agent',
             'PYTHONPATH':str(PAYLOAD/'hermes-agent'),'PYTHONDONTWRITEBYTECODE':'1'}
        result=subprocess.run([PYTHON,Path(__file__).resolve().with_name('hermes_runner.py')],env=env,
              input=json.dumps(dict(system=payload['messages'][0]['content'],payload=payload)),text=True,
              cwd=d,timeout=240,capture_output=True,check=True)
        return json.loads(result.stdout.split('SAMROS_RESULT=')[-1].splitlines()[0])
