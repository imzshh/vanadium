/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Modal,Input,Button,Form,DatePicker,Select,Icon,message} from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;

import uuid from 'node-uuid';

class TaskFormModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            task: {}
        };
    }

    render(){
        const {lang,visible,users,disabled} = this.props;
        const {task} = this.state;
        const taskPlaceHolder = lang.method + '/'+ lang.step + '/'+ lang.impactOnProduction;
        const formItemLayout = {
            labelCol: { span: 4},
            wrapperCol: { span: 17,offset: 1}
        };
        const loopSelect = data => {
            const optionHtml = [];
            if(!data){
                return optionHtml;
            }
            data.map((item) => {
                optionHtml.push(<Option key={item.id} value={item.id}>{item.name}</Option>);
            });
            return optionHtml;
        };
        const implementers = [];
        if(users && users.count()){
            users.map(user => {
                const item = {
                    id: user.get('id'),
                    name: user.get('account')
                };
                implementers.push(item);
            });
        }
        const InputStyle = {
            height: '200px'
        };
        let footerBtn = <div className="v-toolbar">
            <Button onClick={this.handleCancelModal.bind(this)}>{lang.cancel}</Button>
            <Button type="primary" onClick={this.handleSureTaskFormSet.bind(this)}>{lang.ok}</Button>
        </div>;
        if(disabled){
            footerBtn = '';
        }
        return (
            <Modal title={lang.task} visible={visible} onCancel={this.handleCancelModal.bind(this)} footer={footerBtn}>
                <div className="v-modal-body-padding">
                    <Form form={this.props.form} horizontal>
                        <FormItem {...formItemLayout} label={lang.task}>
                            <Input value={task.title} autosize={true} disabled={disabled} style={InputStyle} placeholder={taskPlaceHolder} type="textarea"
                                   onChange={this.handleTaskDescriptionChange.bind(this)}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.startTime}>
                            <DatePicker showTime value={task.startTime} disabled={disabled} format='yyyy-MM-dd HH:mm:ss' onChange={this.handleStartTimeSelect.bind(this)}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.endTime}>
                            <DatePicker showTime value={task.endTime} disabled={disabled} format='yyyy-MM-dd HH:mm:ss' onChange={this.handleEndTimeSelect.bind(this)}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.implementPerson} required>
                            <Select placeholder={lang.pleaseSelectImplementPerson} disabled={disabled} value={task.executorId} onChange={this.handleSelectImplementPersonIdChange.bind(this)}>
                                {loopSelect(implementers)}
                            </Select>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.remarks}>
                            <Input value={task.remarks} autosize={true} style={InputStyle} disabled={disabled} placeholder={lang.remarks} type="textarea"
                                   onChange={this.handleRemarksDescriptionChange.bind(this)}/>
                        </FormItem>
                    </Form>
                </div>
            </Modal>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        if(data){
            this.initFormData(data);
        }
    }

    componentWillReceiveProps(nextProps){
        const {data,visible} = nextProps;
        if(visible != this.props.visible && visible){
            this.initFormData(data);
        }
    }

    initFormData(formData){
        this.setState({
            task: formData || {}
        });
    }

    handleSureTaskFormSet(){
        const {onShowModal,onChange,lang} = this.props;
        const {task} = this.state;
        if(!task || !task.executorId){
            message.error(lang.implementPersonNotNull);
            return;
        }
        if(onChange){
            const newTask = Object.assign({},task);
            if(!task.id){
                newTask.id = uuid.v1();
            }
            onChange(newTask);
        }
        if(onShowModal){
            onShowModal(false)
        }
    }

    handleCancelModal(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false)
        }
    }

    handleTaskDescriptionChange(e){
        this.initTaskData({title: e.target.value});
    }

    handleRemarksDescriptionChange(e){
        this.initTaskData({remarks: e.target.value});
    }

    handleStartTimeSelect(date,string){
        const {task} = this.state;
        if(task && task.endTime){
            let endDate = new Date(task.endTime);
            if(date > endDate){
                const {lang} = this.props;
                message.error(lang.startTimeNotGreaterThanEndTime);
                return;
            }
        }
        this.initTaskData({startTime: string || undefined});
    }

    handleEndTimeSelect(date,string){
        const {task} = this.state;
        if(task && task.startTime){
            let startDate = new Date(task.startTime);
            if(date < startDate){
                const {lang} = this.props;
                message.error(lang.endTimeNotLessThanStartTime);
                return;
            }
        }
        this.initTaskData({endTime: string || undefined});
    }

    handleSelectImplementPersonIdChange(value){
        this.initTaskData({executorId: value});
    }

    initTaskData(data){
        const {task} = this.state;
        let newObj = {};
        if(task){
            if(data){
                newObj = Object.assign({},task,data);
            }
        }else{
            if(data){
                newObj = Object.assign({},data);
            }
        }
        if(data){
            this.setState({
                task: newObj
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: TaskFormModal,
    stateProps: [
        'lang',
        'users'
    ],
    actionProps: []
});