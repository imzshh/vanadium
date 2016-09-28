/**
 * Created by benyue.liu on 2016/8/15.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Card,Tree,Icon} from 'antd';

class PartIndexPage extends Component {

    constructor(props){
        super(props);
        this.partNodeId = null;
        this.groupsRequestFlag = true;
    }

    render(){

        return(
            <div>

            </div>
        )
    }

    componentWillMount(){
        const {groups, listGroupsRequest} = this.props;
        if (!groups.count() && this.groupsRequestFlag) {
            listGroupsRequest();
            this.groupsRequestFlag = false;
        }else{
            const {shopId,partId} = this.props.params;
            this.loop(groups,shopId);
            if(this.partNodeId && !partId){
                const url = `/shops/${shopId}/parts/${this.partNodeId}`;
                this.context.router.push(url);
            }
        }
    }

    componentWillReceiveProps(nextProps){
        const {groups} = nextProps;
        if (!groups.count() && this.groupsRequestFlag) {
            this.props.listGroupsRequest();
            this.groupsRequestFlag = false;
        }else{
            const {shopId,partId} = nextProps.params;
            this.loop(groups,shopId);
            if(this.partNodeId && !partId){
                const url = `/shops/${shopId}/parts/${this.partNodeId}`;
                this.context.router.push(url);
            }
        }
    }

    loop(groups,shopId){
        if (!groups || !groups.count()) {
            return null;
        }
        groups.map(group => {
            const subGroups = group.get('subGroups');
            let type = group.get('type');
            if(type == 'shop' && group.get('id') == shopId){
                this.getShopsChildrens(subGroups);
            }
            this.loop(subGroups,shopId);
        });
    };

   getShopsChildrens(array){
        if(!array){
            return [];
        }
        array.forEach(item => {
            const subGroups = item.get('subGroups');
            let type = item.get('type');
            if(type == 'line'){
                return;
            }
            if(type == 'part' && !this.partNodeId){
                this.partNodeId = item.get('id');
            }
            if(subGroups && type != 'part'){
                this.getShopsChildrens(subGroups);
            }
        });
    }
}

PartIndexPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PartIndexPage,
    stateProps: [
        'groups',
        'lang'
    ],
    actionProps: [
        'listGroupsRequest'
    ]
});