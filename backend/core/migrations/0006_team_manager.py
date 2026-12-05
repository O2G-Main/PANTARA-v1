from django.db import migrations, models
import django.db.models.deletion

class Migration(migrations.Migration):
    dependencies = [('core', '0005_workprofile_available_hours_workprofile_leave_dates_and_more')]
    operations = [migrations.AddField(model_name='team', name='manager', field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='managed_teams', to='core.member')), migrations.AddField(model_name='team',name='is_pool',field=models.BooleanField(default=False))]
