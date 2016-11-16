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
        const {lang,visible,users} = this.props;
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
        return (
            <Modal title={lang.task} visible={visible} onOk={this.handleSureTaskFormSet.bind(this)} onCancel={this.handleCancelModal.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form form={this.props.form} horizontal>
                        <FormItem {...formItemLayout} label={lang.task}>
                            <Input value={task.title} autosize={true} style={InputStyle} placeholder={taskPlaceHolder} type="textarea" onChange={this.handleTaskDescriptionChange.bind(this)}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.endTime}>
                            <DatePicker showTime value={task.dueTime} format='yyyy-MM-dd HH:mm:ss' onChange={this.handleTimeSelect.bind(this)}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.implementPerson} required>
                            <Select placeholder={lang.pleaseSelectImplementPerson} value={task.executorId} onChange={this.handleSelectImplementPersonIdChange.bind(this)}>
                                {loopSelect(implementers)}
                            </Select>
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

    handleTimeSelect(date,string){
        this.initTaskData({dueTime: string || undefined});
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