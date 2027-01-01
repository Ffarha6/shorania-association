from rest_framework.test import APITestCase

from accounts.models import User, Village
from .models import Application, Lesson


class FlowTest(APITestCase):
    def test_flow(self):
        v = Village.objects.create(name='t')
        u = User.objects.create_user(username='u', email='u@x.com', password='p')
        boss = User.objects.create_superuser(username='a', email='a@x.com', password='p')
        Lesson.objects.create(title='l', content='c')
        self.client.force_authenticate(u)
        body = {'village': v.id, 'age': 17, 'area': Application.AREAS[0], 'skills': 's'}
        self.assertEqual(self.client.post('/api/volunteers/me/', body).status_code, 400)
        r = self.client.post('/api/volunteers/me/', {**body, 'age': 20})
        self.assertEqual((r.data['application']['status'], r.data['lessons']), ('pending', []))
        self.assertEqual(self.client.get('/api/volunteers/applications/').status_code, 403)
        self.client.force_authenticate(boss)
        pk = Application.objects.get().pk
        self.client.post(f'/api/volunteers/applications/{pk}/decide/', {'status': 'accepted'})
        self.client.force_authenticate(u)
        self.assertEqual(len(self.client.get('/api/volunteers/me/').data['lessons']), 1)
