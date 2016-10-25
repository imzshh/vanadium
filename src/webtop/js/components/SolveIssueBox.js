/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Modal,Menu,Input,Button,Form,DatePicker,Select,Table,Switch,Icon,message} from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;
const confirm = Modal.confirm;

import TaskFormModal from '../components/TaskFormModal';

class SolveIssueBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            verifyPersons: [],
            tasks: [],
            verifyPersonId: undefined,
            taskId: null,
            implementers: [],
            taskModalVisible: false,
            implementPersonId: undefined
        };
    }

    render(){
        const {lang,style,formData} = this.props;
        const {verifyPersonId,verifyPersons,taskId,tasks,taskModalVisible} = this.state;
        const formItemLayout = {
            labelCol: { span: 2 },
            wrapperCol: { span: 21,offset: 1}
        };
        const tableStyle = {
            maxHeight: '200px'
        };
        const spanStyle = {
            color: '#2db7f5',
            cursor: 'hand'
        };
        const loopSelect = data => {
            if(!data){
                return null;
            }
            data.map((item) => {
                return <Option key={item.id}>{item.name}</Option>;
            })
        };
        const taskColumns = [{
            title: lang.task,
            dataIndex: 'name',
            width: '40%'
        },{
            title: lang.endTime,
            dataIndex: 'timeValue',
            width: '20%'
        },{
            title: lang.implementPerson,
            dataIndex: 'implementPersonId',
            width: '20%'
        },{
            width: '20%',
            render:(item,data,index) => {
                return <span>
                    <span style={spanStyle} onClick={this.handleDeleteTaskClick.bind(this,data)}>{lang.delete}</span>
                    <span style={spanStyle} className="ant-divider" />
                    <span style={spanStyle} onClick={this.handleEditTaskClick.bind(this,data)}>{lang.edit}</span>
                    <span style={spanStyle} className="ant-divider" />
                    <span>
                        <Switch checked={data.completeStatus || false} onChange={this.handleCompleteStatusChange.bind(this)} />
                    </span>
                </span>;
            }
        }];
        let task = {};
        const taskDataSource = [];
        if(tasks && tasks.length){
            tasks.forEach(item => {
                if(taskId == item.id){
                    task = item;
                }
                const value = item.taskValue;
                const taskObj = {
                    key: item.id,
                    name: value && value.length > 20 ? value.substring(0,21) : value
                };
                taskDataSource.push(Object.assign({},item,taskObj));
            })
        }
        return (
            <div style={style}>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.plan}>
                        {
                            tasks && tasks.length ?
                                <div className="v-problem-process-dimensions-table">
                                    <Table columns={taskColumns} dataSource={taskDataSource} scroll={{x:false,y:true}} pagination={false} size="middle"
                                           bodyStyle={tableStyle} onRowClick={this.handleSelectTasksTableRow.bind(this)} rowClassName={this.settingRowStyle.bind(this)}/>
                                </div> : ''
                        }
                        <Button onClick={this.handleAddTaskClick.bind(this)} style={{fontSize: 12}}><Icon type="plus"/>{lang.task}</Button>
                        <TaskFormModal data={task} visible={taskModalVisible} onShowModal={this.handleShowOrHideTaskFormModal.bind(this)} onChange={this.handleTaskMesSetChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.verifyPerson}>
                        <Select placeholder={lang.pleaseSelectVerifyPerson} value={verifyPersonId} onChange={this.handleSelectVerifyPersonIdChange.bind(this)}>
                            {loopSelect(verifyPersons)}
                        </Select>
                    </FormItem>
                </Form>
            </div>
        )
    }

    componentWillMount(){
        this.initPageSettingState(this.props);
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.formData != this.props.formData){
            this.initPageSettingState(nextProps);
        }
    }

    initPageSettingState(nowProps){
        const {formData} = nowProps;
        if(formData){
            this.setState({
                verifyPersonId: formData.verifyPersonId,
                tasks: formData.tasks || []
            });
        }
    }

    handleDeleteTaskClick(data){
        const {tasks} = this.state;
        let newList = [];
        if(tasks && tasks.length){
            newList = [].concat(tasks);
            tasks.forEach((item,index) => {
                if(data.id == item.id){
                    newList.splice(index,1);
                }
            });
        }
        this.setState({
            taskId: null,
            tasks: newList
        });
    }

    handleEditTaskClick(data){
        this.setState({
            taskId: data.key,
            taskModalVisible: true
        });
    }

    handleSelectTasksTableRow(data){
        this.setState({
            taskId: data.key,
        });
    }

    handleAddTaskClick(){
        this.setState({
            taskModalVisible: true
        });
    }

    handleShowOrHideTaskFormModal(visible){
        this.setState({
            taskModalVisible: visible
        });
    }

    handleTaskMesSetChange(data){
        const {tasks} = this.state;
        let newList = [];
        if(tasks && tasks.length){
            newList = [].concat(tasks);
            if(tasks.isExistObj('id',data.id)){
                tasks.forEach((item,index) => {
                    if(data.id == item.id){
                        newList[index] = data;
                    }
                });
            }else{
                newList.push(data);
            }
        }else{
            newList.push(data);
        }
        this.setState({
            taskId: data.id,
            tasks: newList
        });
    }

    settingRowStyle(value){
        const {taskId} = this.state;
        let className = '';
        if(taskId == value.key){
            className = 'v-table-tr';
        }
        return className;
    }

    handleSelectVerifyPersonIdChange(e){
        this.setState({
            verifyPersonId: e.target.value
        });
    }

    handleCompleteStatusChange(checked){
        const {tasks,taskId} = this.state;
        let title = '确定取消已完成状态';
        if(checked){
            title = '确定已完成状态';
        }
        confirm({
            title: title,
            onOk:()=>{
                if(tasks && tasks.length){
                    const newList = [].concat(tasks);
                    tasks.forEach((item,index) => {
                        if(item.id == taskId){
                            newList[index].completeStatus = checked;
                        }
                    });
                    this.setState({
                        tasks: newList
                    });
                }
            },
            onCancel() {},
        });
    }
}

export default reduxUtility.connectComponent({
    component: SolveIssueBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});