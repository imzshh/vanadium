import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import LoadingControl from 'LoadingControl';

class PartHomePage extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false
        };
    }

    render(){
        const { lang } = this.props;
        const { isLoading } = this.state;

        return (
            <div className="v-app-wrap">
                <div className="v-main-container"  style={{paddingTop: '60px'}}>
                    <div className="v-part-info">
                        <div className="v-part-info-content">
                            <LoadingControl isLoading={isLoading} style={{marginTop: 150}}/>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const {appState,parts,listPartsRequest} = this.props;
        if (!parts || !parts.count()) {
            this.setState({
                isLoading: true
            },() => {
                listPartsRequest(() => {
                    this.isMountedFlag && this.setState({
                        isLoading: false
                    });
                });
            });
        } else {
            this.parseFirstPart();
        }
    }

    componentDidUpdate(nextProps,nextStates){
        if(nextProps.parts != this.props.parts){
            this.parseFirstPart();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    parseFirstPart(){
        const {plants, projects, parts, appState, lang} = this.props;
        let partObj = null;
        parts && plants && projects && plants.forEach(plant => {
            if(partObj){
                return;
            }
            const plantId = plant.get('id');
            projects.forEach(project => {
                if(project.get('plantId') == plantId && !partObj){
                    const projectId = project.get('id');
                    const firstPart = parts.find(part => part.get('projectId') == projectId && part.get('plantId') == plantId);
                    if(firstPart && webtop.hasPartPermission(appState,firstPart)){
                        partObj = {
                            plantId: plantId,
                            projectId: projectId,
                            partId: firstPart.get('id')
                        };
                    }
                }
            });
        });
        if(!partObj){
            parts && parts.forEach(part => {
                if(partObj){
                    return;
                }
                partObj = {
                    partId: part.get('id')
                };
            });
        }
        partObj && this.context.router.push(`/parts/${partObj.partId}`);
    }
}

PartHomePage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PartHomePage,
    stateProps: [
        'lang',
        'appState',
        'plants',
        'projects',
        'partGroups',
        'parts',
    ],
    actionProps: [
        'setError',
        'listPartsRequest',
    ]
})