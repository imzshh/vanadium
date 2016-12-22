/**
 * Created by benyue.liu on 2016/12/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Link} from 'react-router';
import {Spin,Icon,message} from 'antd';

import AddPartSetModal from '../components/AddPartSetModal';

class PartSetPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            parts: [],
            addPartModalVisible: false
        };
    }

    render(){
        const {lang} = this.props;
        const {addPartModalVisible} = this.state;
        let newList = this.getPartOption();
        return (
            <div className="v-app-wrap">
                <div className="v-main-container"  style={{paddingTop: '60px'}}>
                    <ul className='v-launch-list'>
                        {newList}
                        <li key="add" onClick={this.handleAddPartClick.bind(this)}>
                            <span className='v-launch-span'>
                                <Icon type="plus" />{lang.addPart}
                            </span>
                        </li>
                    </ul>
                </div>
                <AddPartSetModal visible={addPartModalVisible} onChange={this.handleSetPartChange.bind(this)} onShowModal={this.handleHideSetPartModal.bind(this)}/>
            </div>
        )
    }

    componentDidMount() {
        const {appState,loadAppInitialBootData,groups,listGroupsRequest} = this.props;
        if (!appState.appLoaded) {
            loadAppInitialBootData();
        }
        if(groups && groups.count()){
            this.parseParts(groups,appState);
        }else{
            listGroupsRequest();
        }
    }

    componentWillReceiveProps(newProps) {
        const {appState, error,groups,listGroupsRequest} = newProps;

        if (!appState.appLoaded) {
            return;
        }

        const {router} = this.context;
        const {currentUser} = appState;
        if (!currentUser) {
            router.push('/signin');
            return;
        }

        if(groups != this.props.groups){
            if(groups && groups.count()){
                this.parseParts(groups,appState);
            }else{
                listGroupsRequest();
            }
        }

        if (error && error !== this._lastError) {
            message.error(error.message);
            this._lastError = error;
        }
    }

    handleSetPartChange(obj){
        const {parts} = this.state;
        let newList = [].concat(parts);
        if(obj){
            newList.push(obj)
        }
        this.setState({
            parts: newList
        });
    }

    handleHideSetPartModal(){
        this.setState({
            addPartModalVisible: false
        });
    }

    handleAddPartClick(){
        this.setState({
            addPartModalVisible: true
        });
    }

    parseParts(groups,appState){
        let parts = [];
        const isAdmin = webtop.isAdminUser(appState);
        const loopParts = function (groups) {
            if(!groups || !groups.count()){
                return [];
            }
            groups.map(group => {
                const type = group.get('type'),
                    subGroups = group.get('subGroups');
                if (type == 'part') {
                    const permissions = group.get('permissions');
                    if(isAdmin || (permissions && permissions.count())){
                        parts.push({
                            id: group.get('id'),
                            name: group.get('code')
                        });
                    }
                }
                if(subGroups){
                    loopParts(subGroups);
                }
            });
        };
        loopParts(groups);
        this.setState({
            parts
        });
    }

    getPartOption(){
        const {parts} = this.state;
        const liOption = [];
        if(parts && parts.length){
            parts.forEach(item => {
                liOption.push(<li key={item.id} onClick={() => {this.handleOpenPartsPage(item)}}>
                    <span className='v-launch-span'>{item.name}</span>
                </li>)
            });
        }
        return liOption;
    }

    handleOpenPartsPage(part){
        if(part){
            this.context.router.push(`/parts/${part.id}`);
        }
    }
}

PartSetPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PartSetPage,
    stateProps: [
        'lang',
        'groups',
        'error',
        'appState',
    ],
    actionProps: [
        'setError',
        'listGroupsRequest',
        'loadAppInitialBootData'
    ]
})