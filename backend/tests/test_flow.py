import pytest
from fastapi.testclient import TestClient
from backend.app import main

product = {'name':'Sac', 'category':'Accessoires', 'facts':'Cuir'}

@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(main, 'DB', str(tmp_path/'test.sqlite'))
    monkeypatch.setattr(main, 'MODEL', None)
    return TestClient(main.app, headers={'X-Atelier':'1'})


def test_versions(client):
    copy = client.post('/api/generate', json=product).json()
    copy['title'] = '=1+1'
    draft = {'product':product,'copy':copy}
    key = client.post('/api/save',json=draft).json()['id']
    url = f'/api/export/{key}/1'
    assert client.get(url).status_code == 409
    assert client.post(f'/api/approve/{key}/1').is_success
    assert "'=1+1" in client.get(url).text
    draft['product'] = product | {'facts':'Lin'}
    update = f'/api/save?key={key}&rev=1'
    assert client.post(update,json=draft).json()['rev'] == 2
    assert client.post(update,json=draft).status_code == 409
    assert client.get(url).status_code == 409
    assert client.get(f'/api/export/{key}/2').status_code == 409
    rows = client.get('/api/catalogue').json()['items']
    assert rows[1]['data']['product'] == product
    assert not rows[0]['approved']


def test_empty(client):
    assert client.post('/api/generate',json=product | {'name':'  '}).status_code == 422


def test_provider(client, monkeypatch):
    import httpx, json
    result = client.post('/api/generate',json=product).json()
    monkeypatch.setattr(main,'MODEL','test')
    def mock(*args,**kwargs):
        return httpx.Response(200,request=httpx.Request('POST',args[0]),json={'response':json.dumps(result)})
    monkeypatch.setattr(main.httpx,'post',mock)
    assert client.post('/api/generate',json=product).json() == result
    result.clear()
    assert client.post('/api/generate',json=product).status_code == 502
