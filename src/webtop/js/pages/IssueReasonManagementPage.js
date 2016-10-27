/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Form,Row,Col,Input,Table,message,Modal} from 'antd';
import {lists,addListItem,editListItem,deleteListItem} from '../apis/listApi';

const confirm = Modal.confirm;
const FormItem = Form.Item;

class IssueReasonManagementPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            itemList: {},
            listItem: {},
            visible: false,
            listItemValue: '',
            isLoading : true,
            modelTitle : null
        };
    }

    render(){
        let {lang} = this.props;
        let {itemList,listItem,visible,listItemValue,modelTitle} = this.state;
        let listItems = [];
        const formItemLayout = {
            labelCol: { span: 6},
            wrapperCol: { span: 13 ,offset:1}
        };
        let columns = [{
            title: lang.issueReason,
            dataIndex: 'name',
            width:300
        }];
        if(itemList.items){
            listItems = itemList.items;
            itemList.items.forEach(level => {
                level.key = level.id;
            });
        }
        return (
            <div className="v-setting-page">
                <div className="v-setting-tools">
                    <Button type="primary" onClick={this.handleAddClick.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.handleEditClick.bind(this)}>{lang.edit}</Button>
                    <Button onClick={this.handleDeleteClick.bind(this)}>{lang.delete}</Button>
                    <Modal title={modelTitle} visible={visible}
                           onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                        <Form form={this.props.form} horizontal >
                            <FormItem label={lang.name} {...formItemLayout}>
                                <Input value={listItemValue} type="text" onChange={this.handleInputChange.bind(this)}/>
                            </FormItem>
                        </Form>
                    </Modal>
                </div>
                <div className='v-table'>
                    <Table onRowClick={this.handleSelected.bind(this)} rowClassName={this.settingRowStyle.bind(this)} dataSource={listItems} columns={columns} loading={this.state.isLoading} size='middle' pagination={false} bordered></Table>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.handleLists();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleInputChange(e){
        this.setState({
            listItemValue: e.target.value
        });
    }

    handleLists(){
        lists("issueReasons").then(({response,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    itemList: body.itemList,
                    isLoading : false
                });
            }
        }).catch(err => {
            this.setState({
                isLoading : false
            });
            this.props.setError(err);
        });
    }

    handleAddClick(){
        let {lang} = this.props;
        this.setState({
            listItemValue: '',
            listItem : {},
            visible: true,
            modelTitle : lang.add + lang.issueReason
        });
    }

    handleEditClick(){
        let {lang} = this.props;
        let {listItem} = this.state;
        if(listItem.key){
            this.setState({
                listItemValue: listItem.name,
                visible: true,
                modelTitle : lang.edit + lang.issueReason
            });
        }
    }

    handleDeleteClick(){
        let {lang} = this.props;
        let {listItem} = this.state;
        if(listItem.key){
            confirm({
                title: lang.confirmDeleteIssueReason,
                onOk: () => {
                    deleteListItem(listItem.key).then(({response,body}) => {
                        if(this.isMountedFlag){
                            message.success(lang.deletedSuccessfully);
                            this.setState({
                                listItem: ''
                            });
                        }
                    }).then(() => {
                        this.handleLists();
                    }).catch(err => {
                        this.props.setError(err);
                    });
                },
                onCancel() {}
            });
        }
    }
    settingRowStyle(value){
        const {listItem} = this.state;
        let className = '';
        if(listItem.id == value.key){
            className = 'v-table-tr';
        }
        return className;
    }
    handleSelected(data){
        this.setState({
            listItem : data
        });
    }

    handleOk(){
        let {lang} = this.props;
        let {itemList,listItem ,listItemValue} = this.state;
        let options = {};
        if(listItem.key){
            options = {
                listItem : {
                    id: listItem.id,
                    listId : listItem.listId,
                    code: listItemValue,
                    name: listItemValue
                }
            };
            editListItem(options,listItem.id).then(({response,body}) => {
                if(this.isMountedFlag){
                    message.success(lang.editSuccessfully);
                    this.setState({
                        visible: false
                    });
                }
            }).then(() => {
                this.handleLists();
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            options = {
                listItem : {
                    listId : itemList.id,
                    code: listItemValue,
                    name: listItemValue
                }
            };
            addListItem(options).then(({response,body}) => {
                if(this.isMountedFlag){
                    message.success(lang.addSuccessfully);
                    this.setState({
                        visible: false
                    });
                }
            }).then(() => {
                this.handleLists();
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
    component: IssueReasonManagementPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});