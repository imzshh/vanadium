/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Form,Row,Col,Input,Table,message,Modal} from 'antd';
import {listMonitoringLevels,addMonitoringLevel,editMonitoringLevel,deleteMonitoringLevel} from '../apis/monitoringLevelApi';

const confirm = Modal.confirm;
const FormItem = Form.Item;

class MonitoringLevelManagementPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            monitoringLevels: [],
            monitoringLevel: {},
            visible: false,
            monitoringLevelValue: ''
        };
    }

    render(){
        let {lang} = this.props;
        let {monitoringLevels,visible,monitoringLevelValue} = this.state;
        const formItemLayout = {
            labelCol: { span: 6},
            wrapperCol: { span: 13 ,offset:1}
        };
        let columns = [{
            title: lang.monitoringLevel,
            dataIndex: 'name',
            width:300
        }];
        if(monitoringLevels){
            monitoringLevels.forEach(level => {
                level.key = level.id;
            });
        }
        return (
            <div className="v-setting-page">
                <div className="v-setting-tools">
                    <Button type="primary" onClick={this.handleAddClick.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.handleEditClick.bind(this)}>{lang.edit}</Button>
                    <Button onClick={this.handleDeleteClick.bind(this)}>{lang.delete}</Button>
                    <Modal maskClosable={false} title={lang.monitoringLevel} visible={visible}
                           onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                        <Form horizontal >
                            <FormItem label={lang.monitoringLevel} {...formItemLayout}>
                                <Input value={monitoringLevelValue} type="text" onChange={this.handleInputChange.bind(this)}/>
                            </FormItem>
                        </Form>
                    </Modal>
                </div>
                <div className='v-table'>
                    <div className="v-table-width">
                        <Table onRowClick={this.handleSelected.bind(this)} dataSource={monitoringLevels} columns={columns}
                               size='middle' pagination={false} bordered/>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.handleListMonitoringLevels();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleInputChange(e){
        this.setState({
            monitoringLevelValue: e.target.value
        });
    }

    handleListMonitoringLevels(){
        listMonitoringLevels().then(({response,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    monitoringLevels: body.monitoringLevels
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    handleAddClick(){
        this.setState({
            monitoringLevelValue: '',
            visible: true
        });
    }

    handleEditClick(){
        let {monitoringLevel} = this.state;
        if(monitoringLevel.key){
            this.setState({
                monitoringLevelValue: monitoringLevel.name,
                visible: true
            });
        }
    }

    handleDeleteClick(){
        let {lang} = this.props;
        let {monitoringLevel} = this.state;
        if(monitoringLevel.key){
            confirm({
                title: lang.confirmDeleteMonitoringLevel,
                onOk: () => {
                    deleteMonitoringLevel(monitoringLevel.id).then(({response,body}) => {
                        if(this.isMountedFlag){
                            message.success(lang.deletedSuccessfully);
                            this.setState({
                                monitoringLevel: ''
                            });
                        }
                    }).then(() => {
                        this.handleListMonitoringLevels();
                    }).catch(err => {
                        this.props.setError(err);
                    });
                },
                onCancel() {}
            });
        }else{
            message.error(lang.selectDeleteMonitoringLevel);
        }
    }

    handleSelected(data){
        this.setState({
            monitoringLevel: data
        });
    }

    handleOk(){
        let {lang} = this.props;
        let {monitoringLevel,monitoringLevelValue} = this.state;
        if(monitoringLevel.key){
            let options = {
                monitoringLevelId: monitoringLevel.id,
                monitoringLevel: {
                    id: monitoringLevel.id,
                    code: monitoringLevel.code,
                    name: monitoringLevelValue
                }
            };
            editMonitoringLevel(options).then(({response,body}) => {
                if(this.isMountedFlag){
                    message.success(lang.editSuccessfully);
                    this.setState({
                        visible: false
                    });
                }
            }).then(() => {
                this.handleListMonitoringLevels();
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            let options = {
                monitoringLevel: {
                    code: monitoringLevelValue,
                    name: monitoringLevelValue
                }
            };
            addMonitoringLevel(options).then(({response,body}) => {
                if(this.isMountedFlag){
                    message.success(lang.addSuccessfully);
                    this.setState({
                        visible: false
                    });
                }
            }).then(() => {
                this.handleListMonitoringLevels();
            }).catch(err => {
                this.props.setError(err);
            });
        }

    }

    handleCancel(){
        this.setState({
            visible: false
        });
    }
}

export default reduxUtility.connectComponent({
    component: MonitoringLevelManagementPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});