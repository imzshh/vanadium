/**
 * Created by benyue.liu on 2016/12/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Link} from 'react-router';
import {Spin,Icon,Row,Col,message,Modal,Dropdown,Button} from 'antd';
const confirm = Modal.confirm;

import AddPartSetModal from '../components/AddPartSetModal';
import Grid from '../components/Grid';
import AddPartGroupModal from '../components/AddPartGroupModal';
import * as modelApi from '../apis/modelApi';
import * as partGroupsApi from '../apis/partGroupsApi';

class PartInfoPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            currentGroup: null,
            currentPart: null,
            addPartModalVisible: false,
            partGroupModalVisible: false
        };
    }

    render(){
        const {lang} = this.props;
        const {addPartModalVisible,currentPart,partGroupModalVisible,currentGroup} = this.state;
        const groupsList = this.parsePartGroups();
        const groupName = currentGroup ? currentGroup.get('name') : '';
        return (
            <div className="v-app-wrap">
                <div className="v-main-container"  style={{paddingTop: '60px'}}>
                    <div className="v-part-info">
                        <div className="v-part-info-content">
                            <div className="v-toolbar">
                                <Button onClick={this.handleAddGroupClick.bind(this)}>{lang.addGroup}</Button>
                                <Button onClick={this.handleAddPartClick.bind(this)}>{lang.addPart}</Button>
                            </div>
                            {groupsList}
                        </div>
                    </div>
                </div>
                <AddPartSetModal visible={addPartModalVisible} part={currentPart}
                                 onChange={this.handleSetPartChange.bind(this)} onShowModal={this.handleHideSetPartModal.bind(this)}/>
                <AddPartGroupModal visible={partGroupModalVisible} value={groupName}
                                   onChange={this.handleSetPartGroupChange.bind(this)} onShowModal={this.handleHideSetPartGroupModal.bind(this)}/>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const {appState,loadAppInitialBootData,partGroups,parts,listPartsRequest} = this.props;
        if (!appState.appLoaded) {
            loadAppInitialBootData();
        }
        if(!partGroups || !partGroups.count() || !parts || !parts.count()){
            listPartsRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(newProps) {
        const {appState, error} = newProps;

        if (!appState.appLoaded) {
            return;
        }
        const {router} = this.context;
        const {currentUser} = appState;
        if (!currentUser) {
            router.push('/signin');
            return;
        }

        if (error && error !== this._lastError) {
            message.error(error.message);
            this._lastError = error;
        }
    }

    handleSetPartChange(obj){
        const {setError,lang,listPartsRequest} = this.props;
        if(obj && obj.name){
            let part = {};
            modelApi.createModel({model: obj}).then(({reponse,body}) => {
                if(this.isMountedFlag){
                    part = body.model;
                }
            }).then(() => {
                const options = {
                    groupId: obj.groupId,
                    partId: part.id
                };
                if(options.groupId){
                    this.updateCurrentPartGroupRequest(options);
                }else{
                    listPartsRequest();
                }
            }).catch(err => {
                setError(err);
            })
        }
    }

    handleHideSetPartModal(){
        this.setState({
            addPartModalVisible: false
        });
    }

    handleAddPartClick(){
        this.setState({
            currentPart: null,
            addPartModalVisible: true
        });
    }

    handleEditPartGroupClick(group){
        this.setState({
            currentGroup: group,
            partGroupModalVisible: true
        });
    }

    handleHideSetPartGroupModal(){
        this.setState({
            partGroupModalVisible: false
        });
    }

    handleAddGroupClick(){
        this.setState({
            partGroupModalVisible: true,
            currentGroup: null
        });
    }

    handleDeletePartGroupClick(group){
        const {lang,setError,listPartsRequest} = this.props;
        confirm({
            title: lang.sureDeleteCurrentGroup,
            onOk: () => {
                partGroupsApi.deletePartGroup(group.get('id')).then(({response,body}) => {
                    if(this.isMountedFlag){
                        message.success(lang.deletedSuccessfully);
                    }
                }).then(() => {
                    listPartsRequest();
                }).catch(err => {
                    if(this.isMountedFlag){
                        setError(err);
                    }
                });
            },
            onCancel() {},
        });
    }

    parsePartGroups(){
        const {partGroups,parts,appState,lang} = this.props;
        const groupList = [],partsOfGroup = [];
        const isAdmin = webtop.isAdminUser(appState);
        if(partGroups){
            const {partObj} = webtop.getPartPermissionsByPartId(parts);
            partGroups.forEach((group,index) => {
                const partList = [];
                const subItems = group.get('subItems');
                const groupMgrHtml = <ul className="v-group-edit-ul">
                    <li onClick={() => {this.handleEditPartGroupClick(group)}}>{lang.editGroup}</li>
                    <li onClick={() => {this.handleDeletePartGroupClick(group)}}>{lang.deleteGroup}</li>
                </ul>;
                groupList.push(<ul  key={'group'+ index} className='v-part-list-title'>
                    <li>{group.get('name')}</li>
                    <li>
                       <div>

                       </div>
                    </li>
                    <li style={{cursor: 'pointer',textAlign: 'end'}}>
                        <Dropdown overlay={groupMgrHtml} trigger={['click']}>
                            <Icon type="down-circle-o"/>
                        </Dropdown>
                    </li>
                </ul>);
                if (subItems){
                    subItems.forEach(subItem => {
                        partsOfGroup.push(subItem.get('id'));
                        const currentPart = partObj['part_'+subItem.get('id')];
                        if(isAdmin || (currentPart && currentPart.permission)){
                            partList.push({
                                id: subItem.get('id'),
                                name: currentPart.name
                            });
                        }
                    });
                }
                groupList.push(<Grid data={partList} span={6} gutter={16} isLink={true} key={'part'+index}/>);
            });
        }
        if(parts){
            const partsOfNoGroup = [];
            parts.forEach(part => {
                const permissions = part.get('permissions');
                if(isAdmin || (permissions && permissions.count())){
                    if(partsOfGroup.indexOf(part.get('id')) == -1){
                        partsOfNoGroup.push({
                            id: part.get('id'),
                            name: part.get('name')
                        });
                    }
                }
            });
            if(partsOfNoGroup.length){
                groupList.push(<ul className="v-part-list-title" key={'no-group'}>
                    <li>{lang.noGroup}</li>
                    <li>
                        <div>

                        </div>
                    </li>
                    <li style={{textAlign: 'end'}}>

                    </li>
                </ul>);
                groupList.push(<Grid data={partsOfNoGroup} span={6} gutter={16} isLink={true} key={'no-part'}/>);
            }
        }
        return groupList;
    }

    updateCurrentPartGroupRequest(options){
        const {setError,lang,listPartsRequest} = this.props;
        partGroupsApi.addPartInPartGroup(options).then(() => {
            if(this.isMountedFlag){
                message.success(lang.editSuccessfully);
            }
        }).then(() => {
            listPartsRequest();
        }).catch(err => {
            if(this.isMountedFlag){
                setError(err);
            }
        });
    }

    handleSetPartGroupChange(value) {
        const {currentGroup} = this.state;
        if(!value){
            return;
        }
        if(currentGroup){
            this.handleEditGroup(value);
        }else{
            this.handleCreateGroup(value);
        }
    }

    handleCreateGroup(value){
        const {setError,lang,listPartsRequest} = this.props;
        const options = {
            group: {
                category: 'Part',
                code: value,
                name: value
            }
        };
        partGroupsApi.createPartGroup(options).then(({response,body}) => {
            if(this.isMountedFlag){
                message.success(lang.addSuccessfully);
            }
        }).then(() => {
            listPartsRequest();
        }).catch(err => {
            if(this.isMountedFlag){
                setError(err);
            }
        });
    }

    handleEditGroup(value){
        const {setError, lang, listPartsRequest} = this.props;
        const {currentGroup} = this.state;
        const groupId = currentGroup ? currentGroup.get('id') : '';
        if (!groupId) {
            message.error(lang.noSelectGroup);
            return;
        }
        const options = {
            groupId: groupId,
            group: {
                category: 'Part',
                code: value,
                name: value,
                id: groupId
            }
        };
        partGroupsApi.editPartGroup(options).then(({response, body}) => {
            if (this.isMountedFlag) {
                message.success(lang.editSuccessfully);
            }
        }).then(() => {
            listPartsRequest();
        }).catch(err => {
            if (this.isMountedFlag) {
                setError(err);
            }
        });
    }
}

PartInfoPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PartInfoPage,
    stateProps: [
        'lang',
        'error',
        'appState',
        'partGroups',
        'parts',
    ],
    actionProps: [
        'setError',
        'listPartsRequest',
        'loadAppInitialBootData'
    ]
})