import { DateTimePicker } from '@nativescript/datetimepicker';
import { Application } from '@nativescript/core';
import { ApplicationSettings } from '@nativescript/core';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import {
  NativeScriptCommonModule,
  NativeScriptRouterModule,
  NativeScriptFormsModule,
} from '@nativescript/angular';

@Component({
  selector: 'Home',
  templateUrl: './home.component.html',
  standalone: true,
  imports: [NativeScriptCommonModule, NativeScriptRouterModule, NativeScriptFormsModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class HomeComponent {
  edit_window_modal = false; // модальное окно редактирования
  add_window_modal = false; // модальное окно добавления

  name_task = ""; // название задачи
  task_color: string = '#700A42'; // цвет задачи по умолчанию
  date_task_str = ""; // дата выполнения задачи

  edit_name_task = "";
  edit_date_task = "";

  colors = false; // окно выбора цвета задачи
  choice_color = '';

  index = null; // индекс задачи
  
  filter_open = false;
  filter = "all";


  tasks: { name: string, date: string, color: string, status: boolean }[] = []; // массив задач

  ngOnInit() { // показать сохраненные задачи
    const saved_tasks = ApplicationSettings.getString('tasks');
    if (saved_tasks) {
      this.tasks = JSON.parse(saved_tasks);
    }
  }

  add_task() { // добавление задач в массив
    if (this.name_task === "" || this.date_task_str === "") {
      alert("Заполните поля названия и даты выполнения");
      return;
    }

    this.add_window_modal = false;
    this.colors = false;
    this.tasks.push({ name: this.name_task, date: this.date_task_str, color: this.task_color, status: false });

    this.name_task = ""; 
    this.date_task_str = "";
    this.task_color = '#700A42';
    this.choice_color = '';

    ApplicationSettings.setString('tasks', JSON.stringify(this.tasks));
  }

  edit_task(index: number) { // открыть редактирование задачи
    this.edit_window_modal = true;
    this.index = index;
    this.choice_color = this.tasks[index].color;
    this.edit_name_task = this.tasks[index].name;
    this.edit_date_task = this.tasks[index].date;
  }

  complete_edit_task() { // сохранить изменения задачи
    if (this.edit_name_task === "" || this.edit_date_task === "") {
      alert("Заполните поля названия и даты выполнения");
      return;
    }

    this.tasks[this.index].name = this.edit_name_task;
    this.tasks[this.index].date = this.edit_date_task;
    this.tasks[this.index].color = this.choice_color;

    this.edit_name_task = "";
    this.edit_date_task = "";
    this.index = null;

    this.edit_window_modal = false;
    this.colors = false;
    this.choice_color = '';

    ApplicationSettings.setString('tasks', JSON.stringify(this.tasks));
  }

  select_date() { // указать дату выполнения
    const context = Application.android.foregroundActivity;
    DateTimePicker.pickDate({
      title: "Выберите дату",
      context,
    }).then((selectedDate) => {
      if (selectedDate) {
        DateTimePicker.pickTime({
          title: "Выберите время",
          context,
        }).then((selectedTime) => {
          if (selectedTime) {
            selectedDate.setHours(selectedTime.getHours());
            selectedDate.setMinutes(selectedTime.getMinutes());
            this.date_task_str = format(selectedDate, 'dd.MM.yyyy HH:mm', { locale: ru });
            this.edit_date_task = format(selectedDate, 'dd.MM.yyyy HH:mm', { locale: ru });
          }
        });
      }
    });
  }

  select_color(color: string) { // сменить цвет задачи
    this.task_color = color;
    this.choice_color = color;
    ApplicationSettings.setString('tasks', JSON.stringify(this.tasks));
  }

  delete_task(index: number) { // удалить задачу
    this.tasks.splice(index,1);
    ApplicationSettings.setString('tasks', JSON.stringify(this.tasks));
  }

  get true_tasks() { // фильтр выполненных задач
    return this.tasks.filter(el => el.status);
  }

  get false_tasks() { // фильтр невыполненных задач
    return this.tasks.filter(el => !el.status);
  }
}
