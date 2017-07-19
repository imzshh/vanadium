/**
 * Created by benyue.liu on 2016/5/3.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import VForm from '../components/VForm';
import {Button, Menu, message, Modal} from 'antd';
const MenuItem = Menu.Item;
const confirm = Modal.confirm;

import {addDepartment,editDepartment,delDepartment} from '../apis/departmentsApi';

class DepartmentForm extends Component {

    render(){
        let {lang,department} = this.props;
        let items = [
            {
                id: 'code',
                label: lang.departmentCode
            },
            {
                id: 'name',
                label: lang.departmentName
            }
        ];

        let actions = [
            <Button type="primary" htmlType="submit" key="save">{lang.save}</Button>
        ];
        const layout = {
            labelSpan: 6,
            wrapperSpan: 15,
        };
        return(
            <VForm items={items} actions={actions} data={department} layout={layout} onSubmitData={this.props.onSubmitData}/>
        )
    }
}

class DepartmentManagementPage extends Component{

    constructor(props){
        super(props);
        this.state = {
            department: null,
            current:''
        };
    }

    render(){
        const {lang, departments} = this.props;
        const {department, current} = this.state;

        return (
            <div className="v-setting-page">
                <div className="v-setting-tools">
                    <Button type="primary" onClick={this.addDepartment.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.deleteDepartment.bind(this)}>{lang.delete}</Button>
                </div>
                <div className="v-setting-left-nav">
                    {
                        departments && departments.length ?
                        <Menu selectedKeys={[current]} onClick={this.handlerSelect.bind(this)}>
                            {
                                departments.map((item) => {
                                    return <MenuItem key={item.id} id={item.id}>{item.name}</MenuItem>;
                                })
                            }
                        </Menu>
                            :
                        <div className="v-no-data-prompt">{lang.noData}</div>
                    }
                </div>
                <div className="v-setting-right-form">
                    <div className="v-form-container-sm">
                        <DepartmentForm lang={lang} department={department || {}} onSubmitData={this.handlerSaveDepartmentForm.bind(this)}/>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        let {departments} = this.props;
        if (!departments || !departments.length) {
            this.props.departmentsListRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    addDepartment(){
        this.setState({
            department: null,
            current: ''
        });
    }

    handlerSelect(e){
        const {departments} = this.props;
        const department = departments && departments.find(item => e.key == item.id);
        if(department){
            this.setState({
                department: department,
                current: e.key
            });
        }
    }

    deleteDepartment(){
        const {lang} = this.props;
        confirm({
            title: lang.confirmDeleteDepartment,
            onOk: () => {
                this.handlerDelSureClick();
            },
            onCancel() {}
        });
    }

    handlerDelSureClick(){
        const {lang, departmentsListRequest, setError} = this.props;
        const {id} = this.state.department || {};
        if(id){
            delDepartment(id).then(({response, body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        current: '',
                        department: null
                    });
                    message.success(lang.deletedSuccessfully);
                }
            }).then(() => {
                this.isMountedFlag && departmentsListRequest();
            }).catch(err => {
                this.isMountedFlag && setError(err);
            });
        }else{
            message.error(lang.selectDeleteDepartment);
        }
    }

    handlerSaveDepartmentForm(formData){
        const {id, parentId} = this.state.department || {};
        const department = {
            code: formData.code,
            name: formData.name,
            parentId: parentId,
            children: []
        };
        const options = {
            department: department
        };
        if(id){
            options.departmentId = id;
            this.editDepartmentRequest(department);
        }else{
            this.addDepartmentRequest(department);
        }
    }

    editDepartmentRequest(department){
        const {lang, departmentsListRequest, setError} = this.props;
        editDepartment(department).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    current: department.code
                });
                message.success(lang.editSuccessfully);
            }
        }).then(() => {
            this.isMountedFlag && departmentsListRequest();
        }).catch(err => {
            this.isMountedFlag && setError(err);
        });
    }

    addDepartmentRequest(department){
        const {lang, departmentsListRequest, setError} = this.props;
        addDepartment(department).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    current: department.code
                });
                message.success(lang.addSuccessfully);
            }
        }).then(() => {
            this.isMountedFlag && departmentsListRequest();
        }).catch(err => {
            this.isMountedFlag && setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: DepartmentManagementPage,
    stateProps: [
        'lang',
        'departments'
    ],
    actionProps: [
        'setError',
        'departmentsListRequest'
    ]
});